<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Models\User;
use App\Notifications\BaseNotification;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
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
            foreach ($allNotifiables as $u) {
                $this->clearUnreadCountCache($u);
            }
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

    /** Role => [URL prefix, fallback landing page]. */
    protected const ROLE_HOME = [
        'vendor' => ['/vendor/', '/vendor/dashboard'],
        'market_supervisor' => ['/market-supervisor/', '/market-supervisor/dashboard'],
        'revenue_clerk_collector' => ['/rcc/', '/rcc/dashboard'],
        'head' => ['/head/', '/head/dashboard'],
    ];

    /**
     * Make a stored notification URL safe for the recipient: fix legacy paths and
     * fall back to the role's dashboard when the URL belongs to another role (avoids 403/404).
     */
    public static function resolveUrl(?string $url, UserRole|string|null $role): ?string
    {
        if (! $url) {
            return null;
        }

        $roleValue = $role instanceof UserRole ? $role->value : (string) $role;

        $url = strtr($url, [
            '/vendor/payments' => '/vendor/payment-history',
            '/vendor/letter-of-intent' => '/vendor/documents',
            '/vendor/stalls' => '/vendor/mystall',
            '/vendor/rental-applications' => '/vendor/rental-application',
        ]);

        [$prefix, $home] = self::ROLE_HOME[$roleValue] ?? [null, null];

        if ($prefix === null || str_starts_with($url, $prefix)) {
            return $url;
        }

        if ($roleValue === 'head' && preg_match('#payment|bill|deposit#', $url)) {
            return '/head/reports';
        }

        return $home;
    }

    /**
     * Cache TTL for notifications (3 minutes = 180 seconds).
     * Automatically invalidated when new notifications are sent or marked as read.
     */
    protected const NOTIF_CACHE_TTL = 180;

    /**
     * Get unread notifications count for a user (cached for 180 seconds)
     */
    public function getUnreadCount(User $user): int
    {
        return (int) Cache::remember("user_unread_notif_count_{$user->user_id}", self::NOTIF_CACHE_TTL, fn () => $user->unreadNotifications()->count());
    }

    /**
     * Get recent unread notifications formatted for instant toast presentation (cached for 180 seconds)
     *
     * @return array<int, array<string, mixed>>
     */
    public function getPendingToasts(User $user, int $limit = 3): array
    {
        return Cache::remember("user_pending_toasts_{$user->user_id}", self::NOTIF_CACHE_TTL, function () use ($user, $limit) {
            $unreads = $user->unreadNotifications()->latest()->limit($limit)->get();

            return $unreads->map(function ($notification) use ($user) {
                $data = is_array($notification->data)
                    ? $notification->data
                    : (json_decode($notification->data ?? '', true) ?: []);

                return [
                    'id' => (string) $notification->id,
                    'type' => (string) $notification->type,
                    'title' => (string) ($data['title'] ?? 'Notification'),
                    'message' => (string) ($data['message'] ?? 'You have a pending notification.'),
                    'url' => self::resolveUrl($data['url'] ?? null, $user->role),
                    'priority' => (string) ($data['priority'] ?? 'normal'),
                ];
            })->all();
        });
    }

    /**
     * Clear unread notifications count cache for a user
     */
    public function clearUnreadCountCache(User|int $user): void
    {
        $userId = $user instanceof User ? $user->user_id : $user;
        Cache::forget("user_unread_notif_count_{$userId}");
        Cache::forget("user_pending_toasts_{$userId}");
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
            $this->clearUnreadCountCache($user);

            return true;
        }

        return false;
    }

    /**
     * Mark all notifications as read for a user
     */
    public function markAllAsRead(User $user): int
    {
        $affected = $user->unreadNotifications()->update(['read_at' => now()]);
        $this->clearUnreadCountCache($user);

        return $affected;
    }
}
