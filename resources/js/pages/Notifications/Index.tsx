import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, Link } from '@inertiajs/react';
import { Archive, Bell, Filter, RefreshCw, Trash2 } from 'lucide-react';
import {
    breadcrumbs,
    getIconDetails,
    getNotificationStyles,
    GROUP_SECTIONS,
    ORIGIN_BADGE_CONFIG,
    resolveTargetUrl,
    useNotificationsPage,
    type Notification,
    type StatusFilter,
} from './const';

// ─── Origin filter tabs (Head role only) ─────────────────────────────────────

const ORIGIN_FILTERS = [
    { value: '', label: 'All Origins' },
    { value: 'vendor', label: 'Vendor-origin' },
    { value: 'market_supervisor', label: 'Supervisor-origin' },
    { value: 'rcc', label: 'RCC-origin' },
] as const;

// ─── Status filter tabs ─────────────────────────────────────────────────────

const STATUS_FILTERS: {
    value: StatusFilter;
    label: (total: number, unread: number) => string;
}[] = [
    { value: 'all', label: (total) => `All (${total})` },
    { value: 'unread', label: (_, unread) => `Unread (${unread})` },
    {
        value: 'read',
        label: (total, unread) => `Read (${total - unread})`,
    },
];

// ─── Skeleton loader ─────────────────────────────────────────────────────────

const SKELETON_COUNT = 5;

function SkeletonList() {
    return (
        <div className="space-y-4">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div
                    key={i}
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
}

// ─── Category badge ──────────────────────────────────────────────────────────

function CategoryBadge({ origin }: { origin?: string }) {
    const key = origin?.toLowerCase() || '';
    const config = ORIGIN_BADGE_CONFIG[key] ?? ORIGIN_BADGE_CONFIG.default;
    return <Badge className={config.className}>{config.label}</Badge>;
}

// ─── Notification card ───────────────────────────────────────────────────────

function NotificationCard({
    n,
    onNavigate,
    onDelete,
}: {
    n: Notification;
    onNavigate: (n: Notification, e?: React.MouseEvent) => void;
    onDelete: (id: string) => void;
}) {
    const { Icon, colorClasses } = getIconDetails(n);
    const styles = getNotificationStyles(n);
    const targetUrl = resolveTargetUrl(n);

    return (
        <div
            onClick={() => onNavigate(n)}
            className={`group relative flex items-start gap-4 p-5 cursor-pointer border rounded-2xl transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${styles.cardBg}`}
        >
            {/* Icon */}
            <div
                className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-full shadow-sm transition-transform group-hover:scale-105 ${colorClasses}`}
            >
                <Icon className="h-5 w-5 stroke-[2]" />
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {!n.read && (
                            <span className="h-2 w-2 rounded-full bg-blue-600 flex-shrink-0 animate-pulse" />
                        )}
                        <h3
                            className={`text-base tracking-tight truncate text-slate-900 dark:text-white ${styles.titleColor}`}
                        >
                            {n.title}
                        </h3>
                        <CategoryBadge origin={n.origin_role} />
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

                {targetUrl && (
                    <div className="pt-1">
                        <Button
                            variant="link"
                            size="sm"
                            onClick={(e) => onNavigate(n, e)}
                            className="h-auto p-0 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                        >
                            View Details
                        </Button>
                    </div>
                )}
            </div>

            {/* Delete (hover) */}
            <div className="flex-shrink-0 self-center opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(n.id);
                    }}
                    className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
                    title="Delete notification"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function NotificationsPage() {
    const {
        isHead,
        notifications,
        filteredNotifications,
        grouped,
        loading,
        originFilter,
        setOriginFilter,
        statusFilter,
        setStatusFilter,
        unreadCount,
        fetchNotifications,
        markAllAsRead,
        deleteNotification,
        handleNavigate,
    } = useNotificationsPage();

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifications" />

            <div className="p-2 py-4 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300 min-h-screen">
                <div className="w-full space-y-4">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300 flex flex-col">
                        {/* Header */}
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
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                        fetchNotifications(originFilter)
                                    }
                                    disabled={loading}
                                    className="h-9 w-9 rounded-full text-slate-500 dark:text-gray-400 hover:text-slate-955 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Refresh Notifications"
                                >
                                    <RefreshCw
                                        className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                                    />
                                </Button>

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

                        {/* Filters */}
                        <div className="px-6 pt-4 pb-2 border-b border-slate-200/60 dark:border-white/5 bg-slate-50/80 dark:bg-slate-900/40 flex flex-wrap items-center justify-between gap-3">
                            {/* Status tabs */}
                            <div className="flex items-center gap-1.5 bg-slate-200/60 dark:bg-slate-800/80 p-1 rounded-lg">
                                {STATUS_FILTERS.map(({ value, label }) => (
                                    <Button
                                        key={value}
                                        variant={
                                            statusFilter === value
                                                ? 'default'
                                                : 'ghost'
                                        }
                                        size="sm"
                                        onClick={() => setStatusFilter(value)}
                                        className="h-7 text-xs font-semibold px-3"
                                    >
                                        {label(
                                            notifications.length,
                                            unreadCount,
                                        )}
                                    </Button>
                                ))}
                            </div>

                            {/* Origin tabs (Head only) */}
                            {isHead && (
                                <div className="flex items-center gap-1.5 bg-slate-200/60 dark:bg-slate-800/80 p-1 rounded-lg">
                                    <Filter className="h-3.5 w-3.5 text-slate-500 ml-2 mr-1" />
                                    {ORIGIN_FILTERS.map(({ value, label }) => (
                                        <Button
                                            key={value}
                                            variant={
                                                originFilter === value
                                                    ? 'default'
                                                    : 'ghost'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                setOriginFilter(value)
                                            }
                                            className="h-7 text-xs font-semibold px-2.5"
                                        >
                                            {label}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="p-6 bg-slate-50/50 dark:bg-gray-900/30 min-h-[400px]">
                            {loading ? (
                                <SkeletonList />
                            ) : filteredNotifications.length === 0 ? (
                                <div className="py-20 text-center flex flex-col items-center justify-center space-y-5">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-gray-500">
                                        <Bell className="h-8 w-8 stroke-[1.75]" />
                                    </div>
                                    <div className="space-y-1.5 max-w-sm">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                            No notifications found
                                        </h3>
                                        <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">
                                            {statusFilter !== 'all' ||
                                            originFilter !== ''
                                                ? 'Try changing your filters to see more notifications.'
                                                : "You're all caught up! We'll notify you whenever something important happens."}
                                        </p>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            fetchNotifications(originFilter)
                                        }
                                        className="h-9 border-slate-200 dark:border-white/10 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-gray-200 text-xs px-4 bg-transparent"
                                    >
                                        <RefreshCw className="mr-2 h-3.5 w-3.5" />
                                        Refresh
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {GROUP_SECTIONS.map(
                                        ({ key, label }) =>
                                            grouped[key].length > 0 && (
                                                <div
                                                    key={key}
                                                    className="space-y-3"
                                                >
                                                    <h2 className="text-xs font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider pl-1">
                                                        {label}
                                                    </h2>
                                                    <div className="space-y-3">
                                                        {grouped[key].map(
                                                            (n) => (
                                                                <NotificationCard
                                                                    key={n.id}
                                                                    n={n}
                                                                    onNavigate={
                                                                        handleNavigate
                                                                    }
                                                                    onDelete={
                                                                        deleteNotification
                                                                    }
                                                                />
                                                            ),
                                                        )}
                                                    </div>
                                                </div>
                                            ),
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
