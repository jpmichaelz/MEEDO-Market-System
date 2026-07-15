import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Archive,
    Bell,
    Calendar,
    CheckCircle2,
    CreditCard,
    Info,
    RefreshCw,
    ShoppingCart,
    Trash2,
    UserPlus,
    XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    icon?: string;
    url?: string;
    read: boolean;
    time: string;
    created_at?: string;
    priority?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Notifications', href: '/notifications/page' },
];

const csrfToken = () =>
    document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content') || '';

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(false);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/notifications', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            const data = await res.json();
            setNotifications(data.notifications || []);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const markAsRead = async (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
        try {
            await fetch(`/notifications/${id}/read`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
            });
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const markAllAsRead = async () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        try {
            await fetch('/notifications/mark-all-read', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
            });
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const deleteNotification = async (id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        try {
            await fetch(`/notifications/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                },
            });
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    };

    const handleClick = (n: Notification) => {
        if (!n.read) markAsRead(n.id);
        if (n.url) window.location.href = n.url;
    };

    // Helper to get Lucide icon and background styling based on notification type
    const getIconDetails = (n: Notification) => {
        const type = n.type?.toLowerCase() || '';
        const icon = n.icon?.toLowerCase() || '';

        if (icon === 'check-circle' || type.includes('success')) {
            return {
                Icon: CheckCircle2,
                colorClasses:
                    'bg-emerald-50 text-emerald-600 border border-emerald-100',
            };
        }
        if (
            icon === 'x-circle' ||
            type.includes('error') ||
            type.includes('fail')
        ) {
            return {
                Icon: XCircle,
                colorClasses: 'bg-red-50 text-red-600 border border-red-100',
            };
        }
        if (
            icon === 'alert-triangle' ||
            icon === 'warning' ||
            type.includes('alert') ||
            type.includes('warning')
        ) {
            return {
                Icon: AlertTriangle,
                colorClasses:
                    'bg-amber-50 text-amber-600 border border-amber-100',
            };
        }
        if (
            icon === 'credit-card' ||
            type.includes('payment') ||
            type.includes('billing')
        ) {
            return {
                Icon: CreditCard,
                colorClasses: 'bg-blue-50 text-blue-600 border border-blue-100',
            };
        }
        if (
            icon === 'user-plus' ||
            type.includes('user') ||
            type.includes('vendor')
        ) {
            return {
                Icon: UserPlus,
                colorClasses:
                    'bg-purple-50 text-purple-600 border border-purple-100',
            };
        }
        if (icon === 'shopping-cart') {
            return {
                Icon: ShoppingCart,
                colorClasses: 'bg-blue-50 text-blue-600 border border-blue-100',
            };
        }
        if (icon === 'calendar') {
            return {
                Icon: Calendar,
                colorClasses:
                    'bg-indigo-50 text-indigo-600 border border-indigo-100',
            };
        }

        return {
            Icon: Info,
            colorClasses: 'bg-slate-50 text-slate-600 border border-slate-200',
        };
    };

    // Helper to group notifications into Today, Yesterday, Earlier
    const groupNotifications = (list: Notification[]) => {
        const today: Notification[] = [];
        const yesterday: Notification[] = [];
        const earlier: Notification[] = [];

        list.forEach((n) => {
            const timeStr = n.time?.toLowerCase() || '';
            const createdAt = n.created_at ? new Date(n.created_at) : null;

            if (
                timeStr.includes('second') ||
                timeStr.includes('minute') ||
                timeStr.includes('hour') ||
                timeStr.includes('today') ||
                timeStr.includes('now') ||
                (timeStr.includes('ago') &&
                    !timeStr.includes('day') &&
                    !timeStr.includes('week') &&
                    !timeStr.includes('month') &&
                    !timeStr.includes('year'))
            ) {
                today.push(n);
            } else if (timeStr.includes('yesterday')) {
                yesterday.push(n);
            } else if (createdAt) {
                const now = new Date();
                const diffTime = Math.abs(now.getTime() - createdAt.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                if (diffDays <= 1) {
                    today.push(n);
                } else if (diffDays === 2) {
                    yesterday.push(n);
                } else {
                    earlier.push(n);
                }
            } else {
                earlier.push(n);
            }
        });

        return { today, yesterday, earlier };
    };

    const grouped = groupNotifications(notifications);

    // Render loading skeletons
    const renderSkeletons = () => (
        <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((idx) => (
                <div
                    key={idx}
                    className="flex items-start gap-4 p-5 bg-white border border-slate-200 rounded-2xl animate-pulse"
                >
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0" />
                    <div className="flex-1 space-y-2.5 min-w-0">
                        <div className="flex justify-between items-center gap-2">
                            <div className="h-4 bg-slate-200 rounded w-1/3" />
                            <div className="h-3 bg-slate-200 rounded w-16" />
                        </div>
                        <div className="h-3 bg-slate-200 rounded w-5/6" />
                        <div className="h-3 bg-slate-200 rounded w-2/3" />
                    </div>
                </div>
            ))}
        </div>
    );

    // Helper to get custom category badges to break visual monotony
    const getCategoryBadge = (n: Notification) => {
        const type = n.type?.toLowerCase() || '';
        const title = n.title?.toLowerCase() || '';

        if (type.includes('vendor') || title.includes('vendor')) {
            return (
                <Badge className="bg-amber-100/70 hover:bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-800/30 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded">
                    Vendor
                </Badge>
            );
        }
        if (type.includes('system') || title.includes('system')) {
            return (
                <Badge className="bg-purple-100/70 hover:bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200/50 dark:border-purple-800/30 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded">
                    System
                </Badge>
            );
        }
        if (
            type.includes('payment') ||
            title.includes('payment') ||
            type.includes('billing')
        ) {
            return (
                <Badge className="bg-blue-100/70 hover:bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/30 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded">
                    Billing
                </Badge>
            );
        }
        return (
            <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded">
                General
            </Badge>
        );
    };

    // Helper to determine fine card styles with gradient washes and colored borders
    const getNotificationStyles = (n: Notification) => {
        const lowerType = n.type?.toLowerCase() || '';
        const lowerTitle = n.title?.toLowerCase() || '';
        const priority = n.priority?.toLowerCase() || '';

        const isDanger =
            lowerType.includes('alert') ||
            lowerType.includes('danger') ||
            lowerType.includes('error') ||
            lowerTitle.includes('alert') ||
            lowerTitle.includes('danger') ||
            priority === 'high';

        if (isDanger) {
            // Danger (Red Theme)
            return {
                cardBg: n.read
                    ? 'bg-red-50/50 hover:bg-red-100/50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30 hover:border-red-300 pl-5'
                    : 'bg-gradient-to-r from-red-50/80 to-red-100/20 dark:from-red-950/20 dark:to-[#161B26] border-red-300 dark:border-red-900/50 hover:border-red-400 shadow-sm border-l-4 border-l-red-500 pl-4',
                titleColor: 'text-red-950 dark:text-red-200 font-bold',
                msgColor: 'text-red-900 dark:text-red-300',
                timeColor: 'text-red-700 dark:text-red-400 font-semibold',
            };
        }

        // Normal (Blue Theme)
        return {
            cardBg: n.read
                ? 'bg-blue-50/50 hover:bg-blue-100/50 dark:bg-blue-950/10 border-blue-200 dark:border-blue-900/30 hover:border-blue-300 pl-5'
                : 'bg-gradient-to-r from-blue-50/80 to-blue-100/20 dark:from-blue-950/20 dark:to-[#161B26] border-blue-300 dark:border-blue-900/50 hover:border-blue-400 shadow-sm border-l-4 border-l-blue-500 pl-4',
            titleColor: 'text-blue-950 dark:text-blue-200 font-bold',
            msgColor: 'text-blue-900 dark:text-blue-300',
            timeColor: 'text-blue-700 dark:text-blue-400 font-semibold',
        };
    };

    // Render notification item card
    const renderCard = (n: Notification) => {
        const { Icon, colorClasses } = getIconDetails(n);
        const styles = getNotificationStyles(n);

        return (
            <div
                key={n.id}
                onClick={() => handleClick(n)}
                className={`group relative flex items-start gap-4 p-5 cursor-pointer border rounded-2xl transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${styles.cardBg}`}
            >
                {/* Colored Icon Container */}
                <div
                    className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full shadow-sm transition-transform group-hover:scale-105 ${colorClasses}`}
                >
                    <Icon className="h-5 w-5 stroke-[2]" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                            {/* Blue unread dot indicator */}
                            {!n.read && (
                                <span className="h-2 w-2 rounded-full bg-blue-600 flex-shrink-0 animate-pulse" />
                            )}
                            <h3
                                className={`text-base tracking-tight truncate text-slate-900 dark:text-white ${styles.titleColor}`}
                            >
                                {n.title}
                            </h3>
                            {getCategoryBadge(n)}
                        </div>
                        <span
                            className={`text-xs font-medium whitespace-nowrap flex-shrink-0 ${styles.timeColor}`}
                        >
                            {n.time}
                        </span>
                    </div>

                    <p
                        className={`text-sm leading-relaxed line-clamp-2 ${styles.msgColor}`}
                    >
                        {n.message}
                    </p>

                    {n.url && (
                        <div className="pt-1">
                            <Link
                                href={n.url}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors hover:underline"
                            >
                                View Details
                            </Link>
                        </div>
                    )}
                </div>

                {/* Action button visible on hover / active */}
                <div className="flex-shrink-0 self-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n.id);
                        }}
                        className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
                        title="Delete notification"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifications" />

            <div className="p-2 py-4 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300 min-h-screen">
                <div className="w-full space-y-4">
                    {/* Main Container */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300 flex flex-col">
                        {/* Sticky Header Section */}
                        <div className="sticky top-0 z-10 bg-white dark:bg-[#161B26] border-b border-slate-200 dark:border-white/5 px-6 py-5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    Notifications
                                </h1>
                                {unreadCount > 0 && (
                                    <Badge
                                        variant="default"
                                        className="rounded-full px-2.5 py-0.5 text-xs font-bold bg-blue-600 hover:bg-blue-600 text-white border-none shadow-sm animate-pulse"
                                    >
                                        {unreadCount}
                                    </Badge>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Ghost Circular Refresh Button */}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={fetchNotifications}
                                    disabled={loading}
                                    className="h-9 w-9 rounded-full text-slate-500 dark:text-gray-400 hover:text-slate-955 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Refresh Notifications"
                                >
                                    <RefreshCw
                                        className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                                    />
                                </Button>

                                {/* Mark All Read */}
                                {unreadCount > 0 && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={markAllAsRead}
                                        className="h-9 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:bg-slate-800 text-slate-700 dark:text-gray-200 font-semibold text-xs px-3 bg-transparent"
                                    >
                                        Mark all as read
                                    </Button>
                                )}

                                {/* Archive */}
                                <Link href="/archive">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-9 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:bg-slate-800 text-slate-700 dark:text-gray-200 font-semibold text-xs px-3 bg-transparent gap-1.5"
                                    >
                                        <Archive className="h-3.5 w-3.5" />
                                        Archive
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="p-6 bg-slate-50/50 dark:bg-gray-900/30 min-h-[400px]">
                            {loading ? (
                                renderSkeletons()
                            ) : notifications.length === 0 ? (
                                /* Premium Empty State */
                                <div className="py-20 text-center flex flex-col items-center justify-center space-y-5">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-gray-500">
                                        <Bell className="h-8 w-8 stroke-[1.75]" />
                                    </div>
                                    <div className="space-y-1.5 max-w-sm">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                            You're all caught up!
                                        </h3>
                                        <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">
                                            We'll notify you whenever something
                                            important happens.
                                        </p>
                                    </div>
                                    <div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={fetchNotifications}
                                            className="h-9 border-slate-200 dark:border-white/10 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-gray-200 text-xs px-4 bg-transparent"
                                        >
                                            <RefreshCw className="mr-2 h-3.5 w-3.5" />
                                            Refresh
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {/* Today Section */}
                                    {grouped.today.length > 0 && (
                                        <div className="space-y-3">
                                            <h2 className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider pl-1">
                                                Today
                                            </h2>
                                            <div className="space-y-3">
                                                {grouped.today.map(renderCard)}
                                            </div>
                                        </div>
                                    )}

                                    {/* Yesterday Section */}
                                    {grouped.yesterday.length > 0 && (
                                        <div className="space-y-3">
                                            <h2 className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider pl-1">
                                                Yesterday
                                            </h2>
                                            <div className="space-y-3">
                                                {grouped.yesterday.map(
                                                    renderCard,
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Earlier Section */}
                                    {grouped.earlier.length > 0 && (
                                        <div className="space-y-3">
                                            <h2 className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider pl-1">
                                                Earlier
                                            </h2>
                                            <div className="space-y-3">
                                                {grouped.earlier.map(
                                                    renderCard,
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
