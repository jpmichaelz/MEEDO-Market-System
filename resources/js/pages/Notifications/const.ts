import { router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    CreditCard,
    Info,
    type LucideIcon,
    ShoppingCart,
    UserPlus,
    XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { BreadcrumbItem } from '@/types';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Notification {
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
    origin_role?: string;
    vendor_id?: number | string;
    rental_id?: number | string;
}

export type StatusFilter = 'all' | 'unread' | 'read';

type IconDetails = {
    Icon: LucideIcon;
    colorClasses: string;
};

type CardStyles = {
    cardBg: string;
    titleColor: string;
    msgColor: string;
    timeColor: string;
};

export type GroupedNotifications = {
    today: Notification[];
    yesterday: Notification[];
    earlier: Notification[];
};

// ─── Constants ───────────────────────────────────────────────────────────────

export const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Notifications', href: '/notifications/page' },
];

const MS_PER_DAY = 86_400_000;

// ─── CSRF helper ─────────────────────────────────────────────────────────────

const csrfToken = () =>
    document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content') || '';

/** Thin wrapper around fetch that injects CSRF + JSON headers. */
const apiFetch = (url: string, method: 'PATCH' | 'DELETE') =>
    fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken(),
        },
    });

// ─── URL resolution ──────────────────────────────────────────────────────────

export const resolveTargetUrl = (n: Notification): string | null => {
    if (n.vendor_id) {
        return `/market-supervisor/manage-vendors?viewVendorId=${n.vendor_id}`;
    }
    return n.url ?? null;
};

// ─── Icon details (data-driven) ──────────────────────────────────────────────

const ICON_CONFIG: Record<string, IconDetails> = {
    success: {
        Icon: CheckCircle2,
        colorClasses:
            'bg-emerald-50 text-emerald-600 border border-emerald-100',
    },
    error: {
        Icon: XCircle,
        colorClasses: 'bg-red-50 text-red-600 border border-red-100',
    },
    warning: {
        Icon: AlertTriangle,
        colorClasses: 'bg-amber-50 text-amber-600 border border-amber-100',
    },
    payment: {
        Icon: CreditCard,
        colorClasses: 'bg-blue-50 text-blue-600 border border-blue-100',
    },
    user: {
        Icon: UserPlus,
        colorClasses:
            'bg-purple-50 text-purple-600 border border-purple-100',
    },
    cart: {
        Icon: ShoppingCart,
        colorClasses: 'bg-blue-50 text-blue-600 border border-blue-100',
    },
    calendar: {
        Icon: Calendar,
        colorClasses:
            'bg-indigo-50 text-indigo-600 border border-indigo-100',
    },
    default: {
        Icon: Info,
        colorClasses: 'bg-slate-50 text-slate-600 border border-slate-200',
    },
};

// Maps raw icon/type keywords -> config key. Add new synonyms here only.
const KEYWORD_TO_CONFIG: Record<string, keyof typeof ICON_CONFIG> = {
    'check-circle': 'success',
    success: 'success',
    'x-circle': 'error',
    error: 'error',
    fail: 'error',
    'alert-triangle': 'warning',
    warning: 'warning',
    alert: 'warning',
    'credit-card': 'payment',
    payment: 'payment',
    billing: 'payment',
    'user-plus': 'user',
    user: 'user',
    vendor: 'user',
    'shopping-cart': 'cart',
    calendar: 'calendar',
};

const KEYWORD_KEYS = Object.keys(KEYWORD_TO_CONFIG);

export const getIconDetails = (n: Notification): IconDetails => {
    const type = n.type?.toLowerCase() || '';
    const icon = n.icon?.toLowerCase() || '';

    // Exact icon match first (cheap, unambiguous)
    if (icon && KEYWORD_TO_CONFIG[icon]) {
        return ICON_CONFIG[KEYWORD_TO_CONFIG[icon]];
    }

    // Fallback: substring match against type
    const matched = KEYWORD_KEYS.find((kw) => type.includes(kw));
    return ICON_CONFIG[matched ? KEYWORD_TO_CONFIG[matched] : 'default'];
};

// ─── Card styles (data-driven) ───────────────────────────────────────────────

const DANGER_KEYWORDS = ['alert', 'danger', 'error'] as const;

const STYLE_PRESETS: Record<'danger' | 'normal', Record<'read' | 'unread', CardStyles>> = {
    danger: {
        read: {
            cardBg: 'bg-red-50/50 hover:bg-red-100/50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30 hover:border-red-300 pl-5',
            titleColor: 'text-red-950 dark:text-red-200 font-bold',
            msgColor: 'text-red-900 dark:text-red-300',
            timeColor: 'text-red-700 dark:text-red-400 font-semibold',
        },
        unread: {
            cardBg: 'bg-gradient-to-r from-red-50/80 to-red-100/20 dark:from-red-950/20 dark:to-[#161B26] border-red-300 dark:border-red-900/50 hover:border-red-400 shadow-sm border-l-4 border-l-red-500 pl-4',
            titleColor: 'text-red-950 dark:text-red-200 font-bold',
            msgColor: 'text-red-900 dark:text-red-300',
            timeColor: 'text-red-700 dark:text-red-400 font-semibold',
        },
    },
    normal: {
        read: {
            cardBg: 'bg-blue-50/50 hover:bg-blue-100/50 dark:bg-blue-950/10 border-blue-200 dark:border-blue-900/30 hover:border-blue-300 pl-5',
            titleColor: 'text-blue-950 dark:text-blue-200 font-bold',
            msgColor: 'text-blue-900 dark:text-blue-300',
            timeColor: 'text-blue-700 dark:text-blue-400 font-semibold',
        },
        unread: {
            cardBg: 'bg-gradient-to-r from-blue-50/80 to-blue-100/20 dark:from-blue-950/20 dark:to-[#161B26] border-blue-300 dark:border-blue-900/50 hover:border-blue-400 shadow-sm border-l-4 border-l-blue-500 pl-4',
            titleColor: 'text-blue-950 dark:text-blue-200 font-bold',
            msgColor: 'text-blue-900 dark:text-blue-300',
            timeColor: 'text-blue-700 dark:text-blue-400 font-semibold',
        },
    },
};

export const getNotificationStyles = (n: Notification): CardStyles => {
    const lowerType = n.type?.toLowerCase() || '';
    const lowerTitle = n.title?.toLowerCase() || '';
    const priority = n.priority?.toLowerCase() || '';

    const isDanger =
        priority === 'high' ||
        DANGER_KEYWORDS.some(
            (kw) => lowerType.includes(kw) || lowerTitle.includes(kw),
        );

    const variant = isDanger ? 'danger' : 'normal';
    const readState = n.read ? 'read' : 'unread';
    return STYLE_PRESETS[variant][readState];
};

// ─── Origin badge config ─────────────────────────────────────────────────────

export const ORIGIN_BADGE_CONFIG: Record<
    string,
    { label: string; className: string }
> = {
    vendor: {
        label: 'Vendor Origin',
        className:
            'bg-amber-100/70 hover:bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-800/30 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded',
    },
    market_supervisor: {
        label: 'Supervisor Origin',
        className:
            'bg-purple-100/70 hover:bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200/50 dark:border-purple-800/30 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded',
    },
    rcc: {
        label: 'RCC Origin',
        className:
            'bg-blue-100/70 hover:bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/30 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded',
    },
    default: {
        label: 'System',
        className:
            'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50 text-[10px] font-bold uppercase tracking-wider py-0 px-2 rounded',
    },
};

// ─── Group notifications (date-based) ────────────────────────────────────────

export const groupNotifications = (
    list: Notification[],
): GroupedNotifications => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfYesterday = startOfToday.getTime() - MS_PER_DAY;

    const today: Notification[] = [];
    const yesterday: Notification[] = [];
    const earlier: Notification[] = [];

    for (const n of list) {
        const ts = n.created_at ? new Date(n.created_at).getTime() : 0;

        if (ts >= startOfToday.getTime()) {
            today.push(n);
        } else if (ts >= startOfYesterday) {
            yesterday.push(n);
        } else {
            earlier.push(n);
        }
    }

    return { today, yesterday, earlier };
};

// ─── Section config for grouped rendering ────────────────────────────────────

export const GROUP_SECTIONS: {
    key: keyof GroupedNotifications;
    label: string;
}[] = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'earlier', label: 'Earlier' },
];

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useNotificationsPage() {
    const { auth } = usePage<{ auth: { user?: { role: string } } }>().props;
    const isHead = auth?.user?.role === 'head';

    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(false);
    const [originFilter, setOriginFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const unreadCount = useMemo(
        () => notifications.filter((n) => !n.read).length,
        [notifications],
    );

    const filteredNotifications = useMemo(() => {
        if (statusFilter === 'all') return notifications;
        const wantRead = statusFilter === 'read';
        return notifications.filter((n) => n.read === wantRead);
    }, [notifications, statusFilter]);

    const grouped = useMemo(
        () => groupNotifications(filteredNotifications),
        [filteredNotifications],
    );

    const fetchNotifications = useCallback(
        async (filterRole = originFilter) => {
            setLoading(true);
            try {
                const url = filterRole
                    ? `/notifications?origin_role=${filterRole}`
                    : '/notifications';
                const res = await fetch(url, {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                });
                const data = await res.json();
                setNotifications(data.notifications || []);
            } catch (error) {
                console.error('Failed to fetch notifications:', error);
                toast.error('Failed to load notifications');
                setNotifications([]);
            } finally {
                setLoading(false);
            }
        },
        [originFilter],
    );

    useEffect(() => {
        fetchNotifications(originFilter);
    }, [originFilter, fetchNotifications]);

    const markAsRead = useCallback(async (id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
        try {
            const res = await apiFetch(`/notifications/${id}/read`, 'PATCH');
            if (res.ok) toast.success('Notification marked as read');
        } catch (error) {
            console.error('Failed to mark as read:', error);
            toast.error('Failed to mark notification as read');
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        try {
            const res = await apiFetch('/notifications/mark-all-read', 'PATCH');
            if (res.ok) toast.success('All notifications marked as read');
        } catch (error) {
            console.error('Failed to mark all as read:', error);
            toast.error('Failed to mark all as read');
        }
    }, []);

    const deleteNotification = useCallback(async (id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        try {
            const res = await apiFetch(`/notifications/${id}`, 'DELETE');
            if (res.ok) toast.success('Notification removed');
        } catch (error) {
            console.error('Failed to delete notification:', error);
            toast.error('Failed to remove notification');
        }
    }, []);

    const handleNavigate = useCallback(
        (n: Notification, e?: React.MouseEvent) => {
            if (e) e.stopPropagation();
            if (!n.read) markAsRead(n.id);
            const targetUrl = resolveTargetUrl(n);
            if (targetUrl) router.visit(targetUrl);
        },
        [markAsRead],
    );

    return {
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
        markAsRead,
        markAllAsRead,
        deleteNotification,
        handleNavigate,
    };
}
