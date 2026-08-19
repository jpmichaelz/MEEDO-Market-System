import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    Archive,
    ArrowUpRight,
    Bell,
    Check,
    CheckCheck,
    CheckCircle2,
    Clock,
    Filter,
    Inbox,
    Layers,
    Mail,
    MailOpen,
    RefreshCw,
    Search,
    ShieldAlert,
    Trash2,
    X,
} from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SUMMARY_CARD_THEMES } from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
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
    { value: 'vendor', label: 'Vendor' },
    { value: 'market_supervisor', label: 'Supervisor' },
    { value: 'rcc', label: 'RCC' },
] as const;

// ─── Status filter tabs ─────────────────────────────────────────────────────

const STATUS_FILTERS: {
    value: StatusFilter;
    label: string;
    icon: typeof Layers;
    count: (total: number, unread: number) => number;
}[] = [
    {
        value: 'all',
        label: 'All Notifications',
        icon: Layers,
        count: (total) => total,
    },
    {
        value: 'unread',
        label: 'Unread',
        icon: Mail,
        count: (_, unread) => unread,
    },
    {
        value: 'read',
        label: 'Read',
        icon: MailOpen,
        count: (total, unread) => Math.max(0, total - unread),
    },
];

// ─── Skeleton loader ─────────────────────────────────────────────────────────

const SKELETON_COUNT = 4;

function SkeletonList() {
    return (
        <div className="space-y-2.5 p-3 sm:p-4">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div
                    key={i}
                    className="flex items-start gap-3.5 p-4 bg-white dark:bg-[#161B26] border border-slate-200 dark:border-white/5 rounded-xl animate-pulse"
                >
                    <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800 flex-shrink-0" />
                    <div className="flex-1 space-y-2 min-w-0">
                        <div className="flex justify-between items-center gap-2">
                            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3" />
                            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-16" />
                        </div>
                        <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-4/5" />
                        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-1/2" />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ─── Category badge ──────────────────────────────────────────────────────────

function CategoryBadge({ origin }: { origin?: string }) {
    if (!origin) return null;
    const key = origin.toLowerCase();
    const config = ORIGIN_BADGE_CONFIG[key] ?? ORIGIN_BADGE_CONFIG.default;
    return (
        <span className={config.className}>
            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
            {config.label}
        </span>
    );
}

// ─── Notification card ───────────────────────────────────────────────────────

function NotificationCard({
    n,
    onNavigate,
    onMarkAsRead,
    onDelete,
}: {
    n: Notification;
    onNavigate: (n: Notification, e?: React.MouseEvent) => void;
    onMarkAsRead: (id: string, notify?: boolean) => void;
    onDelete: (id: string) => void;
}) {
    const { Icon, colorClasses } = getIconDetails(n);
    const styles = getNotificationStyles(n);
    const targetUrl = resolveTargetUrl(n);

    return (
        <div
            onClick={() => onNavigate(n)}
            className={`group relative flex items-start gap-3.5 sm:gap-4 p-3.5 sm:p-4.5 cursor-pointer rounded-xl border transition-all duration-200 ${styles.cardBg}`}
        >
            {/* Icon Box */}
            <div
                className={`flex-shrink-0 flex items-center justify-center h-10 w-10 sm:h-11 sm:w-11 rounded-xl transition-all duration-200 group-hover:scale-105 ${colorClasses}`}
            >
                <Icon className="h-5 w-5 stroke-[2]" />
            </div>

            {/* Main Content */}
            <div className="min-w-0 flex-1 space-y-1.5">
                {/* Header Row */}
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-wrap">
                        {!n.read && (
                            <span
                                className={`h-2.5 w-2.5 rounded-full ${styles.dotColor} flex-shrink-0 animate-pulse`}
                                title="Unread"
                            />
                        )}
                        <h3
                            className={`text-sm sm:text-[15px] tracking-tight truncate ${styles.titleColor}`}
                        >
                            {n.title}
                        </h3>

                        {/* Status Label Badge */}
                        <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border inline-flex items-center gap-1 shadow-2xs ${styles.statusBadgeClass}`}
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
                            {styles.statusLabel}
                        </span>

                        {/* Origin Role Badge */}
                        <CategoryBadge origin={n.origin_role} />
                    </div>

                    <span
                        className={`text-xs whitespace-nowrap flex-shrink-0 flex items-center gap-1 ${styles.timeColor}`}
                    >
                        <Clock className="h-3 w-3 opacity-70" />
                        {n.time}
                    </span>
                </div>

                {/* Message text */}
                <p
                    className={`text-xs sm:text-sm leading-relaxed line-clamp-2 ${styles.msgColor}`}
                >
                    {n.message}
                </p>

                {/* Footer URL Action */}
                {targetUrl && (
                    <div className="pt-1">
                        <span
                            className={`inline-flex items-center gap-1 text-xs font-bold underline-offset-2 hover:underline transition-colors ${styles.timeColor}`}
                        >
                            View details
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                    </div>
                )}
            </div>

            {/* Quick Actions (Mark Read & Delete) */}
            <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity self-center">
                {!n.read && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                            e.stopPropagation();
                            onMarkAsRead(n.id);
                        }}
                        className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-white/80 dark:hover:bg-slate-800 rounded-lg transition-colors shadow-2xs"
                        title="Mark as read"
                    >
                        <Check className="h-4 w-4" />
                    </Button>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(n.id);
                    }}
                    className="h-8 w-8 text-slate-500 hover:text-rose-600 hover:bg-white/80 dark:hover:bg-slate-800 rounded-lg transition-colors shadow-2xs"
                    title="Delete notification"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

// ─── Main page ───────────────────────────────────────────────────────────────

function NotificationsPage() {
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
        searchQuery,
        setSearchQuery,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        handleNavigate,
    } = useNotificationsPage();

    const readCount = Math.max(0, notifications.length - unreadCount);
    const urgentCount = notifications.filter(
        (n) =>
            n.priority === 'high' ||
            n.type.includes('alert') ||
            n.type.includes('error') ||
            n.type.includes('danger') ||
            n.type.includes('terminat') ||
            n.type.includes('reject'),
    ).length;

    interface KpiCardItem {
        id: string;
        label: string;
        count: number;
        icon: React.ElementType;
        filterValue: StatusFilter;
        badgeText: string;
        badgePulse?: boolean;
        bgColor: string;
        borderColor: string;
        activeBorder: string;
        textColor: string;
        iconColor: string;
        activeBadge: string;
    }

    // ─── KPI Summary Cards Configuration ─────────────────────────────────────
    const kpiCards: KpiCardItem[] = [
        {
            id: 'all',
            label: 'Total Notifications',
            count: notifications.length,
            icon: Bell,
            filterValue: 'all' as StatusFilter,
            badgeText: 'All activity',
            ...SUMMARY_CARD_THEMES.blue,
        },
        {
            id: 'unread',
            label: 'Unread Alerts',
            count: unreadCount,
            icon: AlertCircle,
            filterValue: 'unread' as StatusFilter,
            badgeText: unreadCount > 0 ? 'Requires attention' : 'All clear',
            badgePulse: unreadCount > 0,
            ...SUMMARY_CARD_THEMES.amber,
        },
        {
            id: 'read',
            label: 'Reviewed & Read',
            count: readCount,
            icon: CheckCircle2,
            filterValue: 'read' as StatusFilter,
            badgeText: 'Archived updates',
            ...SUMMARY_CARD_THEMES.emerald,
        },
        {
            id: 'urgent',
            label: 'High Priority / Critical',
            count: urgentCount,
            icon: ShieldAlert,
            filterValue: 'all' as StatusFilter,
            badgeText: urgentCount > 0 ? 'Action items' : 'Normal status',
            badgePulse: urgentCount > 0,
            ...SUMMARY_CARD_THEMES.rose,
        },
    ];

    return (
        <>
            <Head title="Notifications" />
            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1.5 sm:p-2 md:p-2.5 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* ─── Main Container Card ─── */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* ─── Header Section ─── */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3.5 sm:px-4 py-2.5 sm:py-3 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-900 dark:text-blue-100">
                                            Notifications
                                        </h1>
                                        <span className="rounded-md bg-blue-600/20 dark:bg-blue-400/30 border border-blue-600/30 dark:border-blue-400/40 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:text-blue-300">
                                            {unreadCount > 0
                                                ? `${unreadCount} Unread`
                                                : 'All Read'}
                                        </span>
                                    </div>
                                    <p className="text-[11px] sm:text-xs text-blue-700/80 dark:text-blue-300/80 font-medium mt-0.5">
                                        Review announcements, rental requests,
                                        system alerts, and activity updates.
                                    </p>
                                </div>

                                {/* Header Action Buttons */}
                                <div className="flex items-center gap-2 self-start sm:self-auto">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() =>
                                            fetchNotifications(originFilter)
                                        }
                                        disabled={loading}
                                        className="h-8 w-8 rounded-lg text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition-colors"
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
                                            className="h-8 text-xs font-semibold bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-800 hover:bg-blue-50 text-blue-800 dark:text-blue-200 rounded-lg gap-1.5 shadow-2xs"
                                        >
                                            <CheckCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                            Mark all as read
                                        </Button>
                                    )}

                                    <Link href="/archive">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs font-semibold bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-200 rounded-lg gap-1.5 shadow-2xs"
                                        >
                                            <Archive className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                                            Archive
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* ─── Top KPI Summary Cards ─── */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-2.5 p-2.5 sm:p-3 border-b border-slate-200/80 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/20">
                            {kpiCards.map((card) => {
                                const IconComponent = card.icon;
                                const isActive =
                                    card.id !== 'urgent' &&
                                    statusFilter === card.filterValue;

                                return (
                                    <button
                                        key={card.id}
                                        type="button"
                                        onClick={() => {
                                            if (card.id === 'urgent') {
                                                setStatusFilter('all');
                                                setSearchQuery('alert');
                                            } else {
                                                setSearchQuery('');
                                                setStatusFilter(
                                                    card.filterValue,
                                                );
                                            }
                                        }}
                                        className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-xl border transition-all duration-200 text-left ${card.bgColor} ${
                                            isActive
                                                ? card.activeBorder
                                                : card.borderColor
                                        } hover:shadow-xs`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-1.5">
                                            <span
                                                className={`text-[11px] sm:text-xs font-semibold ${card.textColor} truncate`}
                                            >
                                                {card.label}
                                            </span>
                                            <IconComponent
                                                className={`h-4 w-4 ${card.iconColor} flex-shrink-0 transition-transform group-hover:scale-110`}
                                            />
                                        </div>

                                        <div className="flex items-baseline justify-between gap-2 mt-auto">
                                            <span
                                                className={`text-lg sm:text-xl font-bold tracking-tight ${card.textColor}`}
                                            >
                                                {card.count}
                                            </span>

                                            <span
                                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                                                    isActive
                                                        ? card.activeBadge
                                                        : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60'
                                                }`}
                                            >
                                                {card.badgePulse && (
                                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                )}
                                                {card.badgeText}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* ─── Control Bar (Filters + Search) ─── */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 px-3 py-2.5 border-b border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26]">
                            {/* Status Tabs */}
                            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
                                {STATUS_FILTERS.map(
                                    ({
                                        value,
                                        label,
                                        icon: TabIcon,
                                        count,
                                    }) => {
                                        const active = statusFilter === value;
                                        const itemCount = count(
                                            notifications.length,
                                            unreadCount,
                                        );
                                        return (
                                            <button
                                                key={value}
                                                onClick={() =>
                                                    setStatusFilter(value)
                                                }
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                                                    active
                                                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                                }`}
                                            >
                                                <TabIcon className="h-3.5 w-3.5 opacity-70" />
                                                <span>{label}</span>
                                                <span
                                                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                                                        active
                                                            ? value ===
                                                                  'unread' &&
                                                              unreadCount > 0
                                                                ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                                                                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                                                            : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                                    }`}
                                                >
                                                    {itemCount}
                                                </span>
                                            </button>
                                        );
                                    },
                                )}
                            </div>

                            {/* Search Input & Origin Filters */}
                            <div className="flex items-center gap-2 flex-1 md:justify-end">
                                <div className="relative w-full md:max-w-xs">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                    <Input
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search notifications..."
                                        className="h-8.5 pl-8.5 pr-8 text-xs bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 rounded-lg focus-visible:ring-1"
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>

                                {/* Origin Tabs (Head Only) */}
                                {isHead && (
                                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl overflow-x-auto">
                                        <Filter className="h-3.5 w-3.5 text-slate-400 ml-1.5 mr-0.5 flex-shrink-0" />
                                        {ORIGIN_FILTERS.map(
                                            ({ value, label }) => {
                                                const active =
                                                    originFilter === value;
                                                return (
                                                    <button
                                                        key={value}
                                                        onClick={() =>
                                                            setOriginFilter(
                                                                value,
                                                            )
                                                        }
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                                                            active
                                                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                                        }`}
                                                    >
                                                        {label}
                                                    </button>
                                                );
                                            },
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ─── Notification List Content ─── */}
                        <div className="p-3 sm:p-4 min-h-[380px]">
                            {loading ? (
                                <SkeletonList />
                            ) : filteredNotifications.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 p-10 text-center flex flex-col items-center justify-center space-y-3.5">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 shadow-xs">
                                        <Inbox className="h-7 w-7 stroke-[1.75]" />
                                    </div>
                                    <div className="space-y-1 max-w-sm">
                                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                            {searchQuery
                                                ? 'No matching notifications'
                                                : statusFilter !== 'all' ||
                                                    originFilter !== ''
                                                  ? 'No notifications in this filter'
                                                  : 'You’re all caught up!'}
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {searchQuery
                                                ? `No notifications found matching "${searchQuery}".`
                                                : statusFilter !== 'all' ||
                                                    originFilter !== ''
                                                  ? 'Try switching to another tab or clearing your filters.'
                                                  : 'New alerts, messages, and updates will appear here.'}
                                        </p>
                                    </div>
                                    {(searchQuery ||
                                        statusFilter !== 'all' ||
                                        originFilter !== '') && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setSearchQuery('');
                                                setStatusFilter('all');
                                                setOriginFilter('');
                                            }}
                                            className="h-8 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 text-slate-700 dark:text-slate-300 shadow-2xs"
                                        >
                                            Reset filters
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {GROUP_SECTIONS.map(
                                        ({ key, label }) =>
                                            grouped[key].length > 0 && (
                                                <div
                                                    key={key}
                                                    className="space-y-2.5"
                                                >
                                                    <div className="flex items-center gap-2 px-1">
                                                        <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                            {label}
                                                        </h2>
                                                        <span className="text-[10px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full">
                                                            {
                                                                grouped[key]
                                                                    .length
                                                            }
                                                        </span>
                                                        <div className="h-px bg-slate-200/80 dark:bg-slate-800 flex-1 ml-2" />
                                                    </div>

                                                    <div className="space-y-2.5">
                                                        {grouped[key].map(
                                                            (n) => (
                                                                <NotificationCard
                                                                    key={n.id}
                                                                    n={n}
                                                                    onNavigate={
                                                                        handleNavigate
                                                                    }
                                                                    onMarkAsRead={
                                                                        markAsRead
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
        </>
    );
}

NotificationsPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default NotificationsPage;
