import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface UseRealTimeNotificationsOptions {
    enabled?: boolean;
    pollingInterval?: number;
    showToastOnNew?: boolean;
}

export function useRealTimeNotifications(
    options: UseRealTimeNotificationsOptions = {},
) {
    const {
        enabled = true,
        pollingInterval = 30000,
        showToastOnNew = true,
    } = options;

    const [unreadCount, setUnreadCount] = useState(0);
    const lastNotificationCount = useRef(0);
    const hasShownInitialToast = useRef(false);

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

        const initial = setTimeout(() => {
            void checkForNewNotifications();
        }, 0);

        const interval = setInterval(
            checkForNewNotifications,
            pollingInterval,
        );

        return () => {
            clearTimeout(initial);
            clearInterval(interval);
        };
    }, [enabled, pollingInterval, checkForNewNotifications]);

    return {
        unreadCount,
        setUnreadCount,
        checkForNewNotifications,
    };
}
