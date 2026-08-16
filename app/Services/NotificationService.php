<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\BaseNotification;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Notification;

class NotificationService
{
    /**
     * Send notification to recipients and automatically include Head role users.
     *
     * @param  User|Collection|array  $recipients
     */
    public function send(BaseNotification $notification, mixed $recipients): void
    {
        $targetUsers = match (true) {
            $recipients instanceof User => collect([$recipients]),
            $recipients instanceof Collection => $recipients,
            is_array($recipients) => collect($recipients),
            default => collect(),
        };

        // Always include Head users so Head receives all system notifications
        $headUsers = User::where('role', 'head')->get();
        $allNotifiables = $targetUsers->concat($headUsers)->unique('user_id');

        if ($allNotifiables->isNotEmpty()) {
            Notification::send($allNotifiables, $notification);
        }
    }

    /**
     * Send notification to all users of a specific role (+ Head).
     */
    public function sendToRole(BaseNotification $notification, string $role): void
    {
        // 1. Fetch ALL users where the 'role' column matches $role (e.g. 'market_supervisor')
        $users = User::where('role', $role)->get();
        // 2. Dispatch the notification to every fetched user
        $this->send($notification, $users);
    }

    /**
     * Get unread notifications count for a user
     */
    public function getUnreadCount(User $user): int
    {
        return $user->unreadNotifications()->count();
    }

    /**
     * Get notifications for a user with role & origin_role filtering
     */
    public function getUserNotifications(User $user, int $limit = 20, array $filters = []): Collection
    {
        $query = $user->notifications()->latest();

        if (! empty($filters['origin_role'])) {
            $query->where('origin_role', $filters['origin_role']);
        }

        if (isset($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        if (isset($filters['read'])) {
            if ($filters['read']) {
                $query->whereNotNull('read_at');
            } else {
                $query->whereNull('read_at');
            }
        }

        return $query->limit($limit)->get();
    }

    /**
     * Mark notification as read for a specific user
     */
    public function markAsRead(string $notificationId, User $user): bool
    {
        $notification = $user->notifications()->where('id', $notificationId)->first();

        if ($notification && ! $notification->read_at) {
            $notification->markAsRead();

            return true;
        }

        return false;
    }

    /**
     * Mark all notifications as read for a user
     */
    public function markAllAsRead(User $user): int
    {
        return $user->unreadNotifications()->update(['read_at' => now()]);
    }
}
