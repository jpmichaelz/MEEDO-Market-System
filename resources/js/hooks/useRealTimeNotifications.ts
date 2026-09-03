import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

interface UseRealTimeNotificationsOptions {
    enabled?: boolean;
    pollingInterval?: number;
    showToastOnNew?: boolean;
    initialCount?: number;
}

const SEEN_NOTIF_TOASTS_KEY = 'meedo_seen_toast_notif_ids';

function getSeenToastIds(): string[] {
    try {
        const stored = sessionStorage.getItem(SEEN_NOTIF_TOASTS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function markToastIdSeen(id: string) {
    try {
        const seen = getSeenToastIds();
        if (!seen.includes(id)) {
            seen.push(id);
            if (seen.length > 100) seen.shift();
            sessionStorage.setItem(SEEN_NOTIF_TOASTS_KEY, JSON.stringify(seen));
        }
    } catch {
        // ignore
    }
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
    const isFirstMountRef = useRef(true);

    // Synchronize when initialCount changes from server shared props
    useEffect(() => {
        if (typeof initialCount === 'number') {
            setUnreadCount(initialCount);
        }
    }, [initialCount]);

    const checkForNewNotifications = useCallback(async () => {
        if (!enabled) return;

        try {
            const countResponse = await fetch('/notifications/unread-count', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!countResponse.ok) return;

            const countData = await countResponse.json();
            const currentCount = countData.unread_count || 0;
            setUnreadCount(currentCount);

            // Only fetch full notification list for toast if new notification arrives after initial page load
            if (
                showToastOnNew &&
                currentCount > 0 &&
                !isFirstMountRef.current
            ) {
                const notifResponse = await fetch('/notifications?limit=5', {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                });

                if (notifResponse.ok) {
                    const notifData = await notifResponse.json();
                    const unreadList = (notifData.notifications || []).filter(
                        (n: { read: boolean }) => !n.read,
                    );

                    const seenIds = getSeenToastIds();

                    // Find unseen unread notifications
                    const unseenUnreads = unreadList.filter(
                        (n: { id: string }) => !seenIds.includes(n.id),
                    );

                    // Mark all current unseen items as seen in session
                    unseenUnreads.forEach((n: { id: string }) =>
                        markToastIdSeen(n.id),
                    );

                    for (const targetNotif of unseenUnreads) {
                        const navigate = (url?: string) => {
                            if (!url) return;
                            router.visit(url);
                        };

                        const isTerminationRejected =
                            targetNotif.type ===
                                'termination_request_rejected' ||
                            ((targetNotif.title
                                ?.toLowerCase()
                                .includes('termination') ||
                                targetNotif.message
                                    ?.toLowerCase()
                                    .includes('termination')) &&
                                (targetNotif.title
                                    ?.toLowerCase()
                                    .includes('reject') ||
                                    targetNotif.message
                                        ?.toLowerCase()
                                        .includes('reject')));

                        const isTerminationRequest =
                            !isTerminationRejected &&
                            (targetNotif.type === 'termination_request' ||
                                targetNotif.title
                                    ?.toLowerCase()
                                    .includes('termination') ||
                                targetNotif.message
                                    ?.toLowerCase()
                                    .includes('termination'));

                        if (isTerminationRejected) {
                            toast.error(
                                targetNotif.title ||
                                    'Contract Termination Rejected',
                                {
                                    description:
                                        targetNotif.message ||
                                        'Your contract termination request was not approved by the Market Supervisor.',
                                    action: {
                                        label: 'View Stall',
                                        onClick: () =>
                                            navigate(
                                                targetNotif.url ||
                                                    '/vendor/mystall',
                                            ),
                                    },
                                    duration: 6000,
                                },
                            );
                        } else if (isTerminationRequest) {
                            toast.warning(
                                targetNotif.title || 'New Termination Request',
                                {
                                    description:
                                        targetNotif.message ||
                                        'A vendor submitted a request to terminate their stall rental contract.',
                                    action: {
                                        label: 'Review',
                                        onClick: () =>
                                            navigate(
                                                targetNotif.url ||
                                                    '/market-supervisor/contract-terminations',
                                            ),
                                    },
                                    duration: 6000,
                                },
                            );
                        } else if (
                            targetNotif.type?.includes('reject') ||
                            targetNotif.title
                                ?.toLowerCase()
                                .includes('reject') ||
                            targetNotif.title?.toLowerCase().includes('overdue')
                        ) {
                            toast.error(targetNotif.title || 'Notice', {
                                description: targetNotif.message,
                                action: targetNotif.url
                                    ? {
                                          label: 'View Details',
                                          onClick: () =>
                                              navigate(targetNotif.url),
                                      }
                                    : undefined,
                                duration: 6000,
                            });
                        } else if (
                            targetNotif.type?.includes('approv') ||
                            targetNotif.title
                                ?.toLowerCase()
                                .includes('approv') ||
                            targetNotif.title?.toLowerCase().includes('success')
                        ) {
                            toast.success(targetNotif.title || 'Success', {
                                description: targetNotif.message,
                                action: targetNotif.url
                                    ? {
                                          label: 'View Details',
                                          onClick: () =>
                                              navigate(targetNotif.url),
                                      }
                                    : undefined,
                                duration: 5000,
                            });
                        } else {
                            toast.info(targetNotif.title || 'Notification', {
                                description: targetNotif.message,
                                action: targetNotif.url
                                    ? {
                                          label: 'View',
                                          onClick: () =>
                                              navigate(targetNotif.url),
                                      }
                                    : undefined,
                                duration: 5000,
                            });
                        }
                    }
                }
            }

            isFirstMountRef.current = false;
        } catch (error) {
            console.error('Failed to check for new notifications:', error);
        }
    }, [enabled, showToastOnNew]);

    // Initial check on mount and periodic polling with tab visibility support
    useEffect(() => {
        if (!enabled) return;

        void checkForNewNotifications();

        const interval = setInterval(checkForNewNotifications, pollingInterval);

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                void checkForNewNotifications();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
        };
    }, [enabled, pollingInterval, checkForNewNotifications]);

    return {
        unreadCount,
        setUnreadCount,
        checkForNewNotifications,
    };
}
