import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface UseRealTimeNotificationsOptions {
    enabled?: boolean;
    pollingInterval?: number;
    showToastOnNew?: boolean;
    initialCount?: number;
}

export function useRealTimeNotifications(
    options: UseRealTimeNotificationsOptions = {},
) {
    const {
        enabled = true,
        pollingInterval = 30000,
        showToastOnNew = true,
        initialCount = 0,
    } = options;

    const [unreadCount, setUnreadCount] = useState(initialCount);
    const lastNotificationCount = useRef(initialCount);
    const hasShownInitialToast = useRef(initialCount > 0);

    // Synchronize when initialCount changes from server shared props
    useEffect(() => {
        if (typeof initialCount === 'number') {
            setUnreadCount(initialCount);
            lastNotificationCount.current = initialCount;
        }
    }, [initialCount]);

    const checkForNewNotifications = useCallback(async () => {
        if (!enabled) return;

        try {
            const response = await fetch('/notifications/unread-count', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) return;

            const data = await response.json();
            const currentCount = data.unread_count || 0;

            if (
                showToastOnNew &&
                hasShownInitialToast.current &&
                currentCount > lastNotificationCount.current
            ) {
                const newCount = currentCount - lastNotificationCount.current;
                toast.message(`New Notifications`, {
                    description: `You have ${newCount} new notification${newCount > 1 ? 's' : ''}`,
                    action: {
                        label: 'View',
                        onClick: () => {
                            window.location.href = '/notifications/page';
                        },
                    },
                });
            }

            lastNotificationCount.current = currentCount;
            hasShownInitialToast.current = true;
            setUnreadCount(currentCount);
        } catch (error) {
            console.error('Failed to check for new notifications:', error);
        }
    }, [enabled, showToastOnNew]);

    useEffect(() => {
        if (!enabled) return;

        const interval = setInterval(
            checkForNewNotifications,
            pollingInterval,
        );

        return () => {
            clearInterval(interval);
        };
    }, [enabled, pollingInterval, checkForNewNotifications]);

    return {
        unreadCount,
        setUnreadCount,
        checkForNewNotifications,
    };
}
