<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\BaseNotification;
use App\Notifications\OrderCreatedNotification;
use App\Notifications\ReservationUpdatedNotification;
use App\Notifications\SystemAlertNotification;
use Illuminate\Support\Collection;

class NotificationService
{
    /**
     * Send a notification to specific users
     */
    public function sendToUsers(BaseNotification $notification, array $userIds): void
    {
        $users = User::whereIn('user_id', $userIds)->get();
        \Illuminate\Support\Facades\Notification::send($users, $notification);
    }

    /**
     * Send notification to users by role
     */
    public function sendToRole(BaseNotification $notification, string $role): void
    {
        $users = User::where('role', $role)->get();
        \Illuminate\Support\Facades\Notification::send($users, $notification);
    }

    /**
     * Send notification to multiple roles
     */
    public function sendToRoles(BaseNotification $notification, array $roles): void
    {
        $users = User::whereIn('role', $roles)->get();
        \Illuminate\Support\Facades\Notification::send($users, $notification);
    }

    /**
     * Send notification to all users
     */
    public function sendToAll(BaseNotification $notification): void
    {
        $users = User::all();
        \Illuminate\Support\Facades\Notification::send($users, $notification);
    }

    /**
     * Send order created notification
     */
    public function sendOrderCreated(array $orderData): void
    {
        $notification = new OrderCreatedNotification($orderData);
        
        // Send to appropriate roles
        $this->sendToRoles($notification, [
            \App\Enums\UserRole::HEAD->value,
            \App\Enums\UserRole::SUPERVISOR->value,
        ]);
    }

    /**
     * Send reservation updated notification
     */
    public function sendReservationUpdated(array $reservationData): void
    {
        $notification = new ReservationUpdatedNotification($reservationData);
        
        // Send to appropriate roles
        $this->sendToRoles($notification, [
            \App\Enums\UserRole::HEAD->value,
            \App\Enums\UserRole::SUPERVISOR->value,
            \App\Enums\UserRole::REVENUE_CLERK_COLLECTOR->value,
        ]);
    }

    /**
     * Send system alert notification
     */
    public function sendSystemAlert(array $alertData): void
    {
        $notification = new SystemAlertNotification($alertData);
        
        if (isset($alertData['target_roles'])) {
            $this->sendToRoles($notification, $alertData['target_roles']);
        } elseif (isset($alertData['target_users'])) {
            $this->sendToUsers($notification, $alertData['target_users']);
        } else {
            $this->sendToAll($notification);
        }
    }

    /**
     * Get unread notifications count for a user
     */
    public function getUnreadCount(User $user): int
    {
        return $user->unreadNotifications()->count();
    }

    /**
     * Get notifications for a user with role-based filtering
     */
    public function getUserNotifications(User $user, int $limit = 20, array $filters = []): Collection
    {
        $query = $user->notifications()->latest();

        // Apply filters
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

        if (isset($filters['date_from'])) {
            $query->where('created_at', '>=', $filters['date_from']);
        }

        if (isset($filters['date_to'])) {
            $query->where('created_at', '<=', $filters['date_to']);
        }

        return $query->limit($limit)->get();
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(string $notificationId): bool
    {
        $notification = \Illuminate\Notifications\DatabaseNotification::find($notificationId);
        
        if ($notification && !$notification->read_at) {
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

    /**
     * Delete old notifications (older than specified days)
     */
    public function cleanupOldNotifications(int $days = 90): int
    {
        $cutoffDate = now()->subDays($days);
        
        return \Illuminate\Notifications\DatabaseNotification::where('created_at', '<', $cutoffDate)
            ->delete();
    }
}
