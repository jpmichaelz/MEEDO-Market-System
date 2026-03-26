import {
    AlertCircle,
    Bell,
    CheckCircle,
    Loader2,
    OctagonAlert,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { index, markRead } from '@/routes/notifications';
import type { BreadcrumbItem } from '@/types';

interface Notification {
    id: string;
    type: 'success' | 'warning' | 'info' | 'error' | 'payment' | 'system';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    date: string;
    time?: string;
    created_at?: string;
    url?: string;
    icon?: string;
    priority?: 'low' | 'normal' | 'high';
    details?: {
        applicant?: string;
        stall?: string;
        amount?: string;
        date?: string;
        reference?: string;
        status?: string;
        order_number?: string;
        customer_name?: string;
        stall_number?: string;
        vendor_name?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
    { title: 'Notifications', href: '/market-supervisor/notifications' },
];

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [markingRead, setMarkingRead] = useState<string | null>(null);

    // Map API notification types to frontend types
    const mapNotificationType = useCallback(
        (apiType: string): Notification['type'] => {
            const typeMap: Record<string, Notification['type']> = {
                OrderCreated: 'info',
                ReservationUpdated: 'warning',
                SystemAlert: 'info',
                payment: 'success',
                system: 'info',
                success: 'success',
                warning: 'warning',
                error: 'error',
                info: 'info',
            };
            return typeMap[apiType] || 'info';
        },
        [],
    );

    // Transform API notifications to frontend format
    const transformNotifications = useCallback(
        (apiNotifications: unknown[]): Notification[] => {
            return apiNotifications.map((notification) => {
                const notif = notification as {
                    id: string;
                    type: string;
                    title: string;
                    message: string;
                    time?: string;
                    read: boolean;
                    created_at?: string;
                    url?: string;
                    icon?: string;
                    priority?: string;
                    details?: Record<string, unknown>;
                };

                const createdAt = notif.created_at
                    ? new Date(notif.created_at)
                    : new Date();
                const now = new Date();
                const diffTime = Math.abs(now.getTime() - createdAt.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                let date = 'Today';
                const timestamp =
                    notif.time ||
                    createdAt.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                    });

                if (diffDays > 1) {
                    date = createdAt.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                    });
                } else if (diffDays === 1) {
                    date = 'Yesterday';
                }

                return {
                    id: notif.id,
                    type: mapNotificationType(notif.type),
                    title: notif.title,
                    message: notif.message,
                    timestamp,
                    read: notif.read,
                    date,
                    time: notif.time,
                    created_at: notif.created_at,
                    url: notif.url,
                    icon: notif.icon,
                    priority:
                        (notif.priority as 'low' | 'normal' | 'high') ||
                        'normal',
                    details: notif.details || {},
                };
            });
        },
        [mapNotificationType],
    );

    // Fetch notifications from API
    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch(index.url(), {
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                },
            });

            if (response.ok) {
                const data = await response.json();
                const transformedNotifications = transformNotifications(
                    data.notifications,
                );
                setNotifications(transformedNotifications);
                setUnreadCount(data.unread_count);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    }, [transformNotifications]);

    const getIcon = (type: string) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'warning':
                return <AlertCircle className="w-5 h-5 text-yellow-500" />;
            case 'error':
                return <OctagonAlert className="w-5 h-5 text-red-500" />;
            default:
                return <Bell className="w-5 h-5 text-blue-500" />;
        }
    };

    // Mark notification as read
    const handleMarkAsRead = async (notificationId: string) => {
        if (markingRead) return;

        try {
            setMarkingRead(notificationId);
            const response = await fetch(markRead.url({ id: notificationId }), {
                method: 'PATCH',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                },
            });

            if (response.ok) {
                setNotifications((prev) =>
                    prev.map((n) =>
                        n.id === notificationId ? { ...n, read: true } : n,
                    ),
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        } finally {
            setMarkingRead(null);
        }
    };

    // Mark all as read
    const handleMarkAllAsRead = async () => {
        const unreadNotifications = notifications.filter((n) => !n.read);

        for (const notification of unreadNotifications) {
            await handleMarkAsRead(notification.id);
        }
    };

    // Fetch notifications on mount
    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const groupedNotifications = notifications.reduce(
        (groups, notification) => {
            const date = notification.date;
            if (!groups[date]) groups[date] = [];
            groups[date].push(notification);
            return groups;
        },
        {} as Record<string, Notification[]>,
    );

    const dateOrder = [
        'Today',
        'Yesterday',
        ...Object.keys(groupedNotifications).filter(
            (date) => !['Today', 'Yesterday'].includes(date),
        ),
    ];

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
                <div className="max-w-5xl mx-auto p-6">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                                    Notifications
                                </h1>
                                <p className="text-slate-600 dark:text-slate-400">
                                    Stay updated with important system
                                    notifications and alerts
                                </p>
                            </div>
                            <button
                                onClick={handleMarkAllAsRead}
                                disabled={
                                    unreadCount === 0 || markingRead !== null
                                }
                                className={`inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-sm hover:shadow-md ${
                                    unreadCount > 0
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                        : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                                } ${markingRead !== null ? 'cursor-wait' : ''}`}
                            >
                                {markingRead !== null ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Marking...
                                    </>
                                ) : unreadCount > 0 ? (
                                    <>
                                        Mark all as read
                                        <span className="ml-2 px-2 py-0.5 bg-blue-500/20 rounded-full text-xs">
                                            {unreadCount}
                                        </span>
                                    </>
                                ) : (
                                    <>All caught up</>
                                )}
                            </button>
                        </div>
                        {unreadCount > 0 && (
                            <div className="inline-flex items-center px-3 py-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-full">
                                <div className="w-2 h-2 bg-blue-600 rounded-full mr-2 animate-pulse" />
                                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                    {unreadCount} unread notification
                                    {unreadCount !== 1 ? 's' : ''}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Notifications Content */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
                            <p className="text-slate-600 dark:text-slate-400">
                                Loading notifications...
                            </p>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                                <Bell className="w-8 h-8 text-slate-400" />
                            </div>
                            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                                No notifications yet
                            </h3>
                            <p className="text-slate-600 dark:text-slate-400 max-w-md">
                                You're all caught up! We'll notify you when
                                there's something new.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            {dateOrder.map((date) => (
                                <div key={date}>
                                    <div className="flex items-center mb-4">
                                        <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />
                                        <h3 className="px-4 text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                            {date}
                                        </h3>
                                        <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />
                                    </div>
                                    <div className="space-y-3">
                                        {groupedNotifications[date]?.map(
                                            (notification) => (
                                                <div
                                                    key={notification.id}
                                                    className={`group relative bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 transition-all duration-300 hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-600 ${
                                                        !notification.read
                                                            ? 'shadow-md border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10'
                                                            : 'shadow-sm'
                                                    }`}
                                                >
                                                    {/* Unread indicator */}
                                                    {!notification.read && (
                                                        <div className="absolute top-6 right-6 w-2 h-2 bg-blue-600 rounded-full" />
                                                    )}

                                                    <div className="flex items-start space-x-4">
                                                        <div
                                                            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                                                notification.type ===
                                                                'success'
                                                                    ? 'bg-green-100 dark:bg-green-900/20'
                                                                    : notification.type ===
                                                                        'warning'
                                                                      ? 'bg-yellow-100 dark:bg-yellow-900/20'
                                                                      : notification.type ===
                                                                          'error'
                                                                        ? 'bg-red-100 dark:bg-red-900/20'
                                                                        : 'bg-blue-100 dark:bg-blue-900/20'
                                                            }`}
                                                        >
                                                            {getIcon(
                                                                notification.type,
                                                            )}
                                                        </div>

                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-start justify-between mb-3">
                                                                <div className="flex-1">
                                                                    <h4 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
                                                                        {
                                                                            notification.title
                                                                        }
                                                                    </h4>
                                                                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                                                        {
                                                                            notification.message
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <span className="flex-shrink-0 ml-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
                                                                    {
                                                                        notification.timestamp
                                                                    }
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center justify-between mt-4">
                                                                <div className="flex items-center space-x-3">
                                                                    {!notification.read && (
                                                                        <span className="inline-flex items-center px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-full">
                                                                            New
                                                                        </span>
                                                                    )}
                                                                    {notification.priority ===
                                                                        'high' && (
                                                                        <span className="inline-flex items-center px-2.5 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-xs font-medium rounded-full">
                                                                            High
                                                                            Priority
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    {!notification.read && (
                                                                        <button
                                                                            onClick={() =>
                                                                                handleMarkAsRead(
                                                                                    notification.id,
                                                                                )
                                                                            }
                                                                            disabled={
                                                                                markingRead ===
                                                                                notification.id
                                                                            }
                                                                            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            {markingRead ===
                                                                            notification.id ? (
                                                                                <>
                                                                                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                                                                    Marking...
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    Mark
                                                                                    as
                                                                                    read
                                                                                </>
                                                                            )}
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        onClick={() => {
                                                                            if (
                                                                                !notification.read
                                                                            ) {
                                                                                handleMarkAsRead(
                                                                                    notification.id,
                                                                                );
                                                                            }
                                                                            if (
                                                                                notification.url
                                                                            ) {
                                                                                window.location.href =
                                                                                    notification.url;
                                                                            }
                                                                        }}
                                                                        className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-200"
                                                                    >
                                                                        View
                                                                        <svg
                                                                            className="w-4 h-4 ml-1"
                                                                            fill="none"
                                                                            stroke="currentColor"
                                                                            viewBox="0 0 24 24"
                                                                        >
                                                                            <path
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                                strokeWidth={
                                                                                    2
                                                                                }
                                                                                d="M9 5l7 7-7 7"
                                                                            />
                                                                        </svg>
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppSidebarLayout>
    );
}
