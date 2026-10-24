import { DropdownMenuContent } from '@/components/ui/dropdown-menu';
import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    icon?: string;
    url?: string;
    priority?: string;
    read: boolean;
    time: string;
    created_at?: string;
}

interface NotificationDropdownProps {
    isOpen?: boolean;
    onClose?: () => void;
    onUnreadCountChange?: (count: number) => void;
}

export default function NotificationDropdown({
    isOpen = false,
    onClose,
    onUnreadCountChange,
}: NotificationDropdownProps) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const syncUnreadCount = (count: number) => {
        setUnreadCount(count);
        onUnreadCountChange?.(count);
    };

    const fetchNotifications = async () => {
        if (
            typeof navigator !== 'undefined' &&
            'onLine' in navigator &&
            !navigator.onLine
        ) {
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/notifications', {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                setLoading(false);
                return;
            }

            const contentType = response.headers.get('content-type') || '';
            if (!contentType.includes('application/json')) {
                setLoading(false);
                return;
            }

            const data = await response.json();
            setNotifications(data.notifications || []);
            syncUnreadCount(data.unread_count || 0);
        } catch (error: any) {
            const isNetworkError =
                error instanceof TypeError &&
                (error.message?.toLowerCase().includes('fetch') ||
                    error.message?.toLowerCase().includes('network') ||
                    error.message?.toLowerCase().includes('failed'));

            if (!isNetworkError) {
                console.warn('Failed to fetch notifications:', error);
            }
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch only when the dropdown opens — no background polling
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const timeout = setTimeout(() => {
            void fetchNotifications();
        }, 0);

        return () => clearTimeout(timeout);
        // Intentionally refetch on open only
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    const handleMarkAllAsRead = async () => {
        // Optimistically clear local state immediately
        setNotifications((prev) =>
            (prev || []).map((n) => ({ ...n, read: true })),
        );
        syncUnreadCount(0);
        window.dispatchEvent(
            new CustomEvent('notifications:count-updated', { detail: 0 }),
        );

        try {
            const response = await fetch('/notifications/mark-all-read', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                // Ensure state and broadcast are locked at 0
                syncUnreadCount(0);
                window.dispatchEvent(
                    new CustomEvent('notifications:count-updated', {
                        detail: 0,
                    }),
                );
            } else {
                console.warn('Failed to persist mark all as read on server');
            }
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const handleMarkAsRead = async (notificationId: string) => {
        const nextCount = Math.max(0, unreadCount - 1);
        setNotifications((prev) =>
            (prev || []).map((n) =>
                n.id === notificationId ? { ...n, read: true } : n,
            ),
        );
        syncUnreadCount(nextCount);
        window.dispatchEvent(
            new CustomEvent('notifications:count-updated', {
                detail: nextCount,
            }),
        );

        try {
            const response = await fetch(
                `/notifications/${notificationId}/read`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                },
            );

            if (!response.ok) {
                console.warn('Failed to mark notification as read on server');
            }
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const handleDelete = async (
        notificationId: string,
        event: React.MouseEvent,
    ) => {
        event.stopPropagation();

        const deletedNotification = notifications.find(
            (n) => n.id === notificationId,
        );
        setNotifications((prev) =>
            (prev || []).filter((n) => n.id !== notificationId),
        );

        if (deletedNotification && !deletedNotification.read) {
            const nextCount = Math.max(0, unreadCount - 1);
            syncUnreadCount(nextCount);
            window.dispatchEvent(
                new CustomEvent('notifications:count-updated', {
                    detail: nextCount,
                }),
            );
        }

        try {
            const response = await fetch(`/notifications/${notificationId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            if (!response.ok) {
                console.warn('Failed to delete notification on server');
            }
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    };

    const handleNotificationClick = async (notification: Notification) => {
        if (!notification.read) {
            await handleMarkAsRead(notification.id);
        }

        if (notification.url) {
            router.visit(notification.url);
        }

        onClose?.();
    };

    const getNotificationIcon = (icon?: string, type?: string) => {
        const iconMap: Record<string, string> = {
            bell: '🔔',
            'check-circle': '✅',
            'x-circle': '❌',
            'credit-card': '💳',
            'user-plus': '👤',
            'alert-triangle': '⚠️',
            'shopping-cart': '🛒',
            calendar: '📅',
        };

        return iconMap[icon || ''] || iconMap[type || ''] || '🔔';
    };

    const getPriorityColor = (priority?: string) => {
        switch (priority) {
            case 'high':
                return 'border-l-red-500';
            case 'normal':
                return 'border-l-blue-500';
            case 'low':
                return 'border-l-gray-300';
            default:
                return 'border-l-blue-500';
        }
    };

    return (
        <DropdownMenuContent
            className="w-80 p-0 overflow-hidden shadow-2xl border-slate-200 rounded-xl"
            align="end"
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-blue-500">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    Notifications
                </h4>
                <div className="flex items-center gap-2">
                    {loading && (
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    )}
                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={handleMarkAllAsRead}
                            className="text-[11px] font-semibold text-blue-100 hover:text-white px-2 py-0.5 rounded-md hover:bg-blue-600/60 active:scale-95 transition-all cursor-pointer"
                        >
                            Mark all read
                        </button>
                    )}
                </div>
            </div>

            {/* Scrollable List */}
            <div className="max-h-[320px] overflow-y-auto">
                {loading && (!notifications || notifications.length === 0) ? (
                    <div className="py-8 text-center text-slate-400">
                        <div className="flex justify-center mb-2">
                            <div className="w-4 h-4 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin" />
                        </div>
                        <p className="text-xs">Loading notifications...</p>
                    </div>
                ) : notifications && notifications.length > 0 ? (
                    notifications.map((n) => (
                        <div
                            key={n.id}
                            className={`group relative px-4 py-3 cursor-pointer transition-all border-b border-slate-50 last:border-0 hover:bg-slate-50 border-l-2 ${getPriorityColor(n.priority)} ${!n.read ? 'bg-blue-50/30' : ''}`}
                            onClick={() => handleNotificationClick(n)}
                        >
                            <div className="flex gap-3 items-start">
                                {/* Icon */}
                                <div className="mt-0.5 text-lg flex-shrink-0">
                                    {getNotificationIcon(n.icon, n.type)}
                                </div>

                                {/* Unread indicator */}
                                {!n.read && (
                                    <div className="mt-1.5 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 shadow-sm" />
                                )}

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline mb-0.5">
                                        <p className="text-sm font-semibold text-slate-900 truncate">
                                            {n.title}
                                        </p>
                                        <span className="text-[10px] text-slate-400 flex-shrink-0">
                                            {n.time}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                        {n.message}
                                    </p>
                                </div>

                                {/* Delete button */}
                                <button
                                    onClick={(e) => handleDelete(n.id, e)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 text-xs p-1"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="py-8 text-center text-slate-400">
                        <p className="text-xs">No notifications</p>
                    </div>
                )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
                <div className="p-1.5 border-t border-slate-100 bg-slate-50/30">
                    <Link
                        href="/notifications/page"
                        onClick={() => onClose?.()}
                        className="block w-full text-center text-xs font-medium text-slate-600 hover:text-slate-900 py-1.5 rounded-lg hover:bg-white transition-colors"
                    >
                        View all activity
                    </Link>
                </div>
            )}
        </DropdownMenuContent>
    );
}
