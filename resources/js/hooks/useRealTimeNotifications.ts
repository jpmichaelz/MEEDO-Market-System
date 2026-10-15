import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useNotificationSound } from '@/hooks/useNotificationSounds';

export interface NotificationItem {
    id: string;
    type?: string;
    title?: string;
    message?: string;
    url?: string | null;
    priority?: string;
}

interface UseRealTimeNotificationsOptions {
    enabled?: boolean;
    pollingInterval?: number;
    showToastOnNew?: boolean;
    initialCount?: number;
    initialPendingToasts?: NotificationItem[];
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

function displayNotificationToast(targetNotif: NotificationItem) {
    const navigate = (url?: string | null) => {
        if (!url) return;
        router.visit(url);
    };

    const isTerminationRejected =
        targetNotif.type === 'termination_request_rejected' ||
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
        toast.error(targetNotif.title || 'Contract Termination Rejected', {
            description:
                targetNotif.message ||
                'Your contract termination request was not approved by the Market Supervisor.',
            action: {
                label: 'View Stall',
                onClick: () => navigate(targetNotif.url || '/vendor/mystall'),
            },
            duration: 6000,
        });
    } else if (isTerminationRequest) {
        toast.warning(targetNotif.title || 'New Termination Request', {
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
        });
    } else if (
        targetNotif.type?.includes('reject') ||
        targetNotif.title?.toLowerCase().includes('reject') ||
        targetNotif.title?.toLowerCase().includes('overdue')
    ) {
        toast.error(targetNotif.title || 'Notice', {
            description: targetNotif.message,
            action: targetNotif.url
                ? {
                      label: 'View Details',
                      onClick: () => navigate(targetNotif.url),
                  }
                : undefined,
            duration: 6000,
        });
    } else if (
        targetNotif.type?.includes('approv') ||
        targetNotif.title?.toLowerCase().includes('approv') ||
        targetNotif.title?.toLowerCase().includes('success')
    ) {
        toast.success(targetNotif.title || 'Success', {
            description: targetNotif.message,
            action: targetNotif.url
                ? {
                      label: 'View Details',
                      onClick: () => navigate(targetNotif.url),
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
                      onClick: () => navigate(targetNotif.url),
                  }
                : undefined,
            duration: 5000,
        });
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
        initialPendingToasts = [],
    } = options;

    const [unreadCount, setUnreadCount] = useState(initialCount);
    const isFirstMountRef = useRef(true);
    const isFetchingRef = useRef(false);
    const abortControllerRef = useRef<AbortController | null>(null);
    const playNotificationSound = useNotificationSound();

    // Instant toast on login/mount if there are pending unread notifications in shared props
    useEffect(() => {
        if (!enabled || !showToastOnNew || !initialPendingToasts?.length) return;

        const seenIds = getSeenToastIds();
        const unseenItems = initialPendingToasts.filter(
            (item) => item?.id && !seenIds.includes(item.id),
        );

        if (unseenItems.length === 0) return;

        // If an approval notification is present, drop conflicting stale LOI rejection alerts
        const hasApproval = unseenItems.some(
            (item) =>
                item.type?.includes('approv') ||
                item.title?.toLowerCase().includes('approv'),
        );
        const filteredItems = hasApproval
            ? unseenItems.filter(
                  (item) =>
                      !item.type?.includes('reject') &&
                      !item.title?.toLowerCase().includes('reject'),
              )
            : unseenItems;

        if (filteredItems.length === 0) return;

        // Brief delay (600ms) to let dashboard mount smoothly before displaying toasts
        const timer = setTimeout(() => {
            unseenItems.forEach((item) => markToastIdSeen(item.id));
            playNotificationSound();
            filteredItems.forEach((item) => displayNotificationToast(item));
        }, 600);

        return () => clearTimeout(timer);
    }, [enabled, showToastOnNew, initialPendingToasts, playNotificationSound]);

    // Synchronize when initialCount changes from server shared props
    useEffect(() => {
        if (typeof initialCount === 'number') {
            setUnreadCount(initialCount);
        }
    }, [initialCount]);

    // Listen for cross-component notification updates (e.g. mark-all-read or mark-as-read)
    useEffect(() => {
        const handleCountUpdated = (event: CustomEvent<number>) => {
            if (typeof event.detail === 'number') {
                setUnreadCount(event.detail);
            }
        };

        window.addEventListener(
            'notifications:count-updated',
            handleCountUpdated as EventListener,
        );

        return () => {
            window.removeEventListener(
                'notifications:count-updated',
                handleCountUpdated as EventListener,
            );
        };
    }, []);

    const checkForNewNotifications = useCallback(
        async (signal?: AbortSignal) => {
            if (!enabled) return;

            // Check if browser is currently offline
            if (
                typeof navigator !== 'undefined' &&
                'onLine' in navigator &&
                !navigator.onLine
            ) {
                return;
            }

            // Prevent overlapping fetch runs
            if (isFetchingRef.current) return;
            isFetchingRef.current = true;

            try {
                const countResponse = await fetch('/notifications/unread-count', {
                    method: 'GET',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    signal,
                });

                if (!countResponse.ok) return;

                const contentType =
                    countResponse.headers.get('content-type') || '';
                if (!contentType.includes('application/json')) return;

                const countData = await countResponse.json();
                const currentCount = countData.unread_count || 0;
                setUnreadCount(currentCount);

                // Only fetch full notification list for toast if new notification arrives after initial page load
                if (
                    showToastOnNew &&
                    currentCount > 0 &&
                    !isFirstMountRef.current
                ) {
                    const notifResponse = await fetch(
                        '/notifications?limit=5',
                        {
                            method: 'GET',
                            credentials: 'same-origin',
                            headers: {
                                Accept: 'application/json',
                                'X-Requested-With': 'XMLHttpRequest',
                            },
                            signal,
                        },
                    );

                    if (notifResponse.ok) {
                        const notifContentType =
                            notifResponse.headers.get('content-type') || '';
                        if (notifContentType.includes('application/json')) {
                            const notifData = await notifResponse.json();
                            const unreadList = (
                                notifData.notifications || []
                            ).filter((n: { read: boolean }) => !n.read);

                            const seenIds = getSeenToastIds();

                            // Find unseen unread notifications
                            const unseenUnreads = unreadList.filter(
                                (n: { id: string }) => !seenIds.includes(n.id),
                            );

                            // Mark all current unseen items as seen in session
                            unseenUnreads.forEach((n: { id: string }) =>
                                markToastIdSeen(n.id),
                            );

                            // Play notification sound once for the batch of new notifications
                            if (unseenUnreads.length > 0) {
                                playNotificationSound();
                            }

                            for (const targetNotif of unseenUnreads) {
                                displayNotificationToast(targetNotif);
                            }
                        }
                    }
                }

                isFirstMountRef.current = false;
            } catch (error: any) {
                // Silently ignore component unmount / navigation aborts
                if (error?.name === 'AbortError') return;

                // Transient network disconnects / device sleep wakeups are normal in polling
                const isNetworkError =
                    error instanceof TypeError &&
                    (error.message?.toLowerCase().includes('fetch') ||
                        error.message?.toLowerCase().includes('network') ||
                        error.message?.toLowerCase().includes('failed'));

                if (isNetworkError) {
                    return;
                }

                console.warn('Real-time notifications check skipped:', error);
            } finally {
                isFetchingRef.current = false;
            }
        },
        [enabled, showToastOnNew, playNotificationSound],
    );

    // Periodic polling with tab visibility support (skips immediate mount fetch since Inertia provides initialCount)
    useEffect(() => {
        if (!enabled) return;

        const controller = new AbortController();
        abortControllerRef.current = controller;

        const interval = setInterval(() => {
            // Only poll if the tab is visible and online
            if (
                document.visibilityState === 'visible' &&
                (typeof navigator === 'undefined' ||
                    !('onLine' in navigator) ||
                    navigator.onLine)
            ) {
                void checkForNewNotifications(controller.signal);
            }
        }, pollingInterval);

        let visibilityTimeout: NodeJS.Timeout | null = null;
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                if (visibilityTimeout) clearTimeout(visibilityTimeout);
                // 600ms grace period so mobile / sleep network sockets finish reconnecting
                visibilityTimeout = setTimeout(() => {
                    void checkForNewNotifications(controller.signal);
                }, 600);
            }
        };

        let onlineTimeout: NodeJS.Timeout | null = null;
        const handleOnline = () => {
            if (onlineTimeout) clearTimeout(onlineTimeout);
            onlineTimeout = setTimeout(() => {
                void checkForNewNotifications(controller.signal);
            }, 600);
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('online', handleOnline);

        return () => {
            controller.abort();
            clearInterval(interval);
            if (visibilityTimeout) clearTimeout(visibilityTimeout);
            if (onlineTimeout) clearTimeout(onlineTimeout);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
            window.removeEventListener('online', handleOnline);
        };
    }, [enabled, pollingInterval, checkForNewNotifications]);

    return {
        unreadCount,
        setUnreadCount,
        checkForNewNotifications,
    };
}
