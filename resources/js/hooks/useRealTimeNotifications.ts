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
        pollingInterval = 10000,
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

            if (showToastOnNew && currentCount > 0) {
                const notifResponse = await fetch('/notifications?limit=10', {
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

                    if (unseenUnreads.length > 0) {
                        // If initial mount, only toast unread items from the last 10 minutes
                        const nowMs = Date.now();
                        const itemsToToast = unseenUnreads.filter(
                            (n: { created_at?: string }) => {
                                if (!isFirstMountRef.current) return true;
                                if (!n.created_at) return true;
                                const createdMs = new Date(n.created_at).getTime();
                                return nowMs - createdMs < 10 * 60 * 1000;
                            },
                        );

                        // Mark all current unseen items as seen in session
                        unseenUnreads.forEach((n: { id: string }) =>
                            markToastIdSeen(n.id),
                        );

                        for (const targetNotif of itemsToToast) {
                            const isTerminationRejected =
                                targetNotif.type ===
                                    'termination_request_rejected' ||
                                ((targetNotif.title?.toLowerCase().includes('termination') ||
                                    targetNotif.message?.toLowerCase().includes('termination')) &&
                                    (targetNotif.title?.toLowerCase().includes('reject') ||
                                        targetNotif.message?.toLowerCase().includes('reject')));

                            const isTerminationRequest =
                                !isTerminationRejected &&
                                (targetNotif.type === 'termination_request' ||
                                    targetNotif.title?.toLowerCase().includes('termination') ||
                                    targetNotif.message?.toLowerCase().includes('termination'));

                            if (isTerminationRejected) {
                                toast.error(
                                    targetNotif.title ||
                                        'Termination Request Rejected',
                                    {
                                        description:
                                            targetNotif.message ||
                                            'Your contract termination request was rejected by the Market Supervisor.',
                                        action: {
                                            label: 'View Stall',
                                            onClick: () => {
                                                window.location.href =
                                                    targetNotif.url ||
                                                    '/vendor/mystall';
                                            },
                                        },
                                        duration: 9000,
                                    },
                                );
                            } else if (isTerminationRequest) {
                                toast.warning(
                                    targetNotif.title ||
                                        'Stall Termination Request',
                                    {
                                        description:
                                            targetNotif.message ||
                                            'A vendor has submitted a contract termination request.',
                                        action: {
                                            label: 'Review Request',
                                            onClick: () => {
                                                window.location.href =
                                                    targetNotif.url ||
                                                    '/market-supervisor/contract-terminations';
                                            },
                                        },
                                        duration: 8000,
                                    },
                                );
                            } else if (
                                targetNotif.type?.includes('reject') ||
                                targetNotif.title?.toLowerCase().includes('reject') ||
                                targetNotif.title?.toLowerCase().includes('overdue')
                            ) {
                                toast.error(targetNotif.title, {
                                    description: targetNotif.message,
                                    action: targetNotif.url
                                        ? {
                                              label: 'View',
                                              onClick: () => {
                                                  window.location.href =
                                                      targetNotif.url;
                                              },
                                          }
                                        : undefined,
                                });
                            } else if (
                                targetNotif.type?.includes('approv') ||
                                targetNotif.title?.toLowerCase().includes('approv') ||
                                targetNotif.title?.toLowerCase().includes('success')
                            ) {
                                toast.success(targetNotif.title, {
                                    description: targetNotif.message,
                                    action: targetNotif.url
                                        ? {
                                              label: 'View',
                                              onClick: () => {
                                                  window.location.href =
                                                      targetNotif.url;
                                              },
                                          }
                                        : undefined,
                                });
                            } else {
                                toast.info(targetNotif.title, {
                                    description: targetNotif.message,
                                    action: targetNotif.url
                                        ? {
                                              label: 'View',
                                              onClick: () => {
                                                  window.location.href =
                                                      targetNotif.url;
                                              },
                                          }
                                        : undefined,
                                });
                            }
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

        const interval = setInterval(
            checkForNewNotifications,
            pollingInterval,
        );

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
