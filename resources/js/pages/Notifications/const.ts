import { router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    AlertOctagon,
    AlertTriangle,
    Bell,
    Calendar,
    CheckCircle2,
    Clock,
    CreditCard,
    FileText,
    FileWarning,
    Info,
    Receipt,
    ShoppingCart,
    UserPlus,
    XCircle,
    type LucideIcon,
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

export type NotificationStatus = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export type IconDetails = {
    Icon: LucideIcon;
    colorClasses: string;
};

export type CardStyles = {
    cardBg: string;
    titleColor: string;
    msgColor: string;
    timeColor: string;
    status: NotificationStatus;
    statusLabel: string;
    statusBadgeClass: string;
    dotColor: string;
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

// ─── Semantic Icon Configurations ────────────────────────────────────────────

const ICON_CONFIG: Record<string, IconDetails> = {
    // ❗ Exclamation in Circle (Critical System Alerts / Overdue)
    alert: {
        Icon: AlertCircle,
        colorClasses:
            'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300/80 dark:border-rose-800/70 shadow-xs',
    },
    // ⚠️ Warning / Termination Request / Action Required
    action_required: {
        Icon: AlertTriangle,
        colorClasses:
            'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800/70 shadow-xs',
    },
    // 📄 Document / Form (New Applications, LOI submissions)
    application: {
        Icon: FileText,
        colorClasses:
            'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800/70 shadow-xs',
    },
    // ❌ X-Circle (Rejections, Cancellations)
    rejection: {
        Icon: XCircle,
        colorClasses:
            'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300/80 dark:border-rose-800/70 shadow-xs',
    },
    // ✓ Checkmark (Approvals, Success)
    success: {
        Icon: CheckCircle2,
        colorClasses:
            'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-800/70 shadow-xs',
    },
    // 💳 Payment / Transaction
    payment: {
        Icon: CreditCard,
        colorClasses:
            'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-300/80 dark:border-blue-800/70 shadow-xs',
    },
    // 👤 User / Vendor Account
    user: {
        Icon: UserPlus,
        colorClasses:
            'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300 border border-purple-300/80 dark:border-purple-800/70 shadow-xs',
    },
    // 🛒 Cart / Stall
    cart: {
        Icon: ShoppingCart,
        colorClasses:
            'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300 border border-sky-300/80 dark:border-sky-800/70 shadow-xs',
    },
    // 📅 Calendar / Schedule
    calendar: {
        Icon: Calendar,
        colorClasses:
            'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-300/80 dark:border-indigo-800/70 shadow-xs',
    },
    // 🔔 Default / Info
    default: {
        Icon: Bell,
        colorClasses:
            'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700 shadow-xs',
    },
};

export const getIconDetails = (n: Notification): IconDetails => {
    const combined = `${n.type || ''} ${n.title || ''} ${n.message || ''} ${n.priority || ''}`.toLowerCase();

    // 1. Rejections / Cancellations / Failures -> ❌ X in Circle
    if (
        combined.includes('reject') ||
        combined.includes('cancel') ||
        combined.includes('fail') ||
        combined.includes('error')
    ) {
        return ICON_CONFIG.rejection;
    }

    // 2. Applications & LOI submissions -> 📄 Document Form icon with warm amber
    if (
        combined.includes('application') ||
        combined.includes('loi') ||
        combined.includes('document')
    ) {
        return ICON_CONFIG.application;
    }

    // 3. Termination Requests (Pending) -> ⚠️ Action Needed Triangle
    if (combined.includes('terminat')) {
        return ICON_CONFIG.action_required;
    }

    // 4. Critical System Alert / Overdue -> ❗ Exclamation Point in Circle
    if (
        combined.includes('alert') ||
        combined.includes('overdue') ||
        combined.includes('urgent') ||
        n.priority?.toLowerCase() === 'high'
    ) {
        return ICON_CONFIG.alert;
    }

    // 5. Approvals / Success / Completed -> ✓ Checkmark in Circle
    if (
        combined.includes('approv') ||
        combined.includes('success') ||
        combined.includes('complet') ||
        combined.includes('verif')
    ) {
        return ICON_CONFIG.success;
    }

    // 6. Warning / Request / Pending Action -> ⚠️ Warning Triangle
    if (combined.includes('warn') || combined.includes('pending') || combined.includes('request')) {
        return ICON_CONFIG.action_required;
    }

    // 7. Payment / Billing / Transaction -> 💳 Credit Card
    if (combined.includes('payment') || combined.includes('bill') || combined.includes('transaction') || combined.includes('receipt') || combined.includes('paid')) {
        return ICON_CONFIG.payment;
    }

    // 8. Vendor / User -> 👤 User Plus
    if (combined.includes('vendor') || combined.includes('user') || combined.includes('account')) {
        return ICON_CONFIG.user;
    }

    // 9. Stall / Cart -> 🛒 Cart
    if (combined.includes('stall') || combined.includes('cart')) {
        return ICON_CONFIG.cart;
    }

    return ICON_CONFIG.default;
};

// ─── Status Detection Helper (Actionable Semantics) ──────────────────────────

export const getNotificationSemanticStatus = (n: Notification): {
    status: NotificationStatus;
    label: string;
} => {
    const combined = `${n.type || ''} ${n.title || ''} ${n.priority || ''}`.toLowerCase();

    // 1. Rejections & Cancellations
    if (
        combined.includes('reject') ||
        combined.includes('cancel') ||
        combined.includes('error') ||
        combined.includes('fail')
    ) {
        let label = 'Rejected';
        if (combined.includes('cancel')) label = 'Cancelled';
        return { status: 'danger', label };
    }

    // 2. Pending Action Items (New Applications, LOIs, Termination Requests, Submissions)
    if (
        combined.includes('application') ||
        combined.includes('loi') ||
        combined.includes('submit') ||
        combined.includes('terminat') ||
        combined.includes('request') ||
        combined.includes('pending') ||
        combined.includes('review')
    ) {
        let label = 'Pending Action';
        if (combined.includes('application') || combined.includes('submit')) label = 'Pending Action: Application';
        else if (combined.includes('loi')) label = 'Pending Action: LOI';
        else if (combined.includes('terminat')) label = 'Pending Action: Termination';
        else if (combined.includes('request')) label = 'Pending Action: Request';
        else if (combined.includes('review')) label = 'Pending Action: Review';
        return { status: 'warning', label };
    }

    // 2. Critical System Alerts & Overdue
    if (
        combined.includes('alert') ||
        combined.includes('overdue') ||
        combined.includes('urgent') ||
        n.priority?.toLowerCase() === 'high'
    ) {
        let label = 'System Alert';
        if (combined.includes('overdue')) label = 'Overdue Notice';
        return { status: 'danger', label };
    }

    // 3. Rejections & Cancellations
    if (
        combined.includes('reject') ||
        combined.includes('cancel') ||
        combined.includes('error') ||
        combined.includes('fail')
    ) {
        let label = 'Rejected';
        if (combined.includes('cancel')) label = 'Cancelled';
        return { status: 'danger', label };
    }

    // 4. Success / Approved / Completed
    if (
        combined.includes('approv') ||
        combined.includes('success') ||
        combined.includes('complet') ||
        combined.includes('verif') ||
        combined.includes('paid')
    ) {
        let label = 'Approved';
        if (combined.includes('complet') || combined.includes('paid')) label = 'Completed';
        return { status: 'success', label };
    }

    // 5. Payment / Info / User / Stall
    if (
        combined.includes('payment') ||
        combined.includes('transaction') ||
        combined.includes('billing') ||
        combined.includes('user') ||
        combined.includes('vendor') ||
        combined.includes('stall')
    ) {
        let label = 'Payment Update';
        if (combined.includes('stall')) label = 'Stall Update';
        else if (combined.includes('user') || combined.includes('vendor')) label = 'Account Update';
        return { status: 'info', label };
    }

    return { status: 'neutral', label: 'System Notice' };
};

// ─── Status-Based Card Styles (Rich Background Colors) ───────────────────────

const STATUS_CARD_THEMES: Record<
    NotificationStatus,
    {
        unread: {
            cardBg: string;
            titleColor: string;
            msgColor: string;
            timeColor: string;
            statusBadgeClass: string;
            dotColor: string;
        };
        read: {
            cardBg: string;
            titleColor: string;
            msgColor: string;
            timeColor: string;
            statusBadgeClass: string;
            dotColor: string;
        };
    }
> = {
    // 🟡 Pending Action / Application / Request / LOI
    warning: {
        unread: {
            cardBg:
                'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/80 border-l-4 border-l-amber-600 dark:border-l-amber-400 hover:bg-amber-100/80 dark:hover:bg-amber-950/60 shadow-xs',
            titleColor: 'text-amber-950 dark:text-amber-100 font-bold',
            msgColor: 'text-amber-900/90 dark:text-amber-200/90',
            timeColor: 'text-amber-700 dark:text-amber-400 font-medium',
            statusBadgeClass:
                'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/70 dark:text-amber-200 dark:border-amber-700 font-bold',
            dotColor: 'bg-amber-600 dark:bg-amber-400',
        },
        read: {
            cardBg:
                'bg-amber-50/40 dark:bg-amber-950/15 border-amber-200/70 dark:border-amber-900/40 hover:bg-amber-50/80 dark:hover:bg-amber-950/30',
            titleColor: 'text-amber-900 dark:text-amber-200 font-semibold',
            msgColor: 'text-amber-800/80 dark:text-amber-300/80',
            timeColor: 'text-amber-600/90 dark:text-amber-400',
            statusBadgeClass:
                'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800 font-medium',
            dotColor: 'bg-amber-500',
        },
    },

    // 🔴 Critical Alerts / Rejections / Overdue
    danger: {
        unread: {
            cardBg:
                'bg-rose-50/90 dark:bg-rose-950/40 border-rose-300 dark:border-rose-900/80 border-l-4 border-l-rose-600 dark:border-l-rose-400 hover:bg-rose-100/80 dark:hover:bg-rose-950/60 shadow-xs',
            titleColor: 'text-rose-950 dark:text-rose-100 font-bold',
            msgColor: 'text-rose-900/90 dark:text-rose-200/90',
            timeColor: 'text-rose-700 dark:text-rose-400 font-medium',
            statusBadgeClass:
                'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-900/70 dark:text-rose-200 dark:border-rose-700 font-bold',
            dotColor: 'bg-rose-600 dark:bg-rose-400',
        },
        read: {
            cardBg:
                'bg-rose-50/40 dark:bg-rose-950/15 border-rose-200/70 dark:border-rose-900/40 hover:bg-rose-50/80 dark:hover:bg-rose-950/30',
            titleColor: 'text-rose-900 dark:text-rose-200 font-semibold',
            msgColor: 'text-rose-800/80 dark:text-rose-300/80',
            timeColor: 'text-rose-600/90 dark:text-rose-400',
            statusBadgeClass:
                'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800 font-medium',
            dotColor: 'bg-rose-500',
        },
    },

    // 🟢 Approved / Completed / Verified
    success: {
        unread: {
            cardBg:
                'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/80 border-l-4 border-l-emerald-600 dark:border-l-emerald-400 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 shadow-xs',
            titleColor: 'text-emerald-950 dark:text-emerald-100 font-bold',
            msgColor: 'text-emerald-900/90 dark:text-emerald-200/90',
            timeColor: 'text-emerald-700 dark:text-emerald-400 font-medium',
            statusBadgeClass:
                'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/70 dark:text-emerald-200 dark:border-emerald-700 font-bold',
            dotColor: 'bg-emerald-600 dark:bg-emerald-400',
        },
        read: {
            cardBg:
                'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200/70 dark:border-emerald-900/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/30',
            titleColor: 'text-emerald-900 dark:text-emerald-200 font-semibold',
            msgColor: 'text-emerald-800/80 dark:text-emerald-300/80',
            timeColor: 'text-emerald-600/90 dark:text-emerald-400',
            statusBadgeClass:
                'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 font-medium',
            dotColor: 'bg-emerald-500',
        },
    },

    // 🔵 Transactions / Info / Updates
    info: {
        unread: {
            cardBg:
                'bg-blue-50/90 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800/80 border-l-4 border-l-blue-600 dark:border-l-blue-400 hover:bg-blue-100/80 dark:hover:bg-blue-950/60 shadow-xs',
            titleColor: 'text-blue-950 dark:text-white font-bold',
            msgColor: 'text-blue-900/90 dark:text-blue-200/90',
            timeColor: 'text-blue-700 dark:text-blue-400 font-medium',
            statusBadgeClass:
                'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-900/70 dark:text-blue-200 dark:border-blue-700 font-bold',
            dotColor: 'bg-blue-600 dark:bg-blue-400',
        },
        read: {
            cardBg:
                'bg-blue-50/40 dark:bg-blue-950/15 border-blue-200/70 dark:border-blue-900/40 hover:bg-blue-50/80 dark:hover:bg-blue-950/30',
            titleColor: 'text-blue-900 dark:text-blue-200 font-semibold',
            msgColor: 'text-blue-800/80 dark:text-blue-300/80',
            timeColor: 'text-blue-600/90 dark:text-blue-400',
            statusBadgeClass:
                'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800 font-medium',
            dotColor: 'bg-blue-500',
        },
    },

    // ⚪ Neutral / System General
    neutral: {
        unread: {
            cardBg:
                'bg-slate-100/90 dark:bg-slate-800/70 border-slate-300 dark:border-slate-700 border-l-4 border-l-slate-600 dark:border-l-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 shadow-xs',
            titleColor: 'text-slate-950 dark:text-white font-bold',
            msgColor: 'text-slate-700 dark:text-slate-300',
            timeColor: 'text-slate-600 dark:text-slate-400 font-medium',
            statusBadgeClass:
                'bg-slate-200 text-slate-900 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-bold',
            dotColor: 'bg-slate-600 dark:bg-slate-400',
        },
        read: {
            cardBg:
                'bg-slate-50/80 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100/60 dark:hover:bg-slate-800/30',
            titleColor: 'text-slate-800 dark:text-slate-200 font-semibold',
            msgColor: 'text-slate-600 dark:text-slate-400',
            timeColor: 'text-slate-500 dark:text-slate-400',
            statusBadgeClass:
                'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 font-medium',
            dotColor: 'bg-slate-400',
        },
    },
};

export const getNotificationStyles = (n: Notification): CardStyles => {
    const { status, label } = getNotificationSemanticStatus(n);
    const readKey = n.read ? 'read' : 'unread';
    const theme = STATUS_CARD_THEMES[status][readKey];

    return {
        ...theme,
        status,
        statusLabel: label,
    };
};

// ─── Origin badge config ─────────────────────────────────────────────────────

export const ORIGIN_BADGE_CONFIG: Record<
    string,
    { label: string; className: string }
> = {
    vendor: {
        label: 'Vendor',
        className:
            'bg-amber-100/90 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/60 text-[11px] font-bold py-0.5 px-2.5 rounded-md inline-flex items-center gap-1 shadow-2xs',
    },
    market_supervisor: {
        label: 'Supervisor',
        className:
            'bg-purple-100/90 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300/70 dark:border-purple-800/60 text-[11px] font-bold py-0.5 px-2.5 rounded-md inline-flex items-center gap-1 shadow-2xs',
    },
    rcc: {
        label: 'RCC',
        className:
            'bg-blue-100/90 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/60 text-[11px] font-bold py-0.5 px-2.5 rounded-md inline-flex items-center gap-1 shadow-2xs',
    },
    default: {
        label: 'System',
        className:
            'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700 text-[11px] font-bold py-0.5 px-2.5 rounded-md inline-flex items-center gap-1 shadow-2xs',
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
    const [searchQuery, setSearchQuery] = useState('');

    const unreadCount = useMemo(
        () => notifications.filter((n) => !n.read).length,
        [notifications],
    );

    const filteredNotifications = useMemo(() => {
        let result = notifications;

        if (statusFilter === 'unread') {
            result = result.filter((n) => !n.read);
        } else if (statusFilter === 'read') {
            result = result.filter((n) => n.read);
        }

        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter(
                (n) =>
                    n.title.toLowerCase().includes(query) ||
                    n.message.toLowerCase().includes(query) ||
                    (n.origin_role && n.origin_role.toLowerCase().includes(query)),
            );
        }

        return result;
    }, [notifications, statusFilter, searchQuery]);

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

    const markAsRead = useCallback(async (id: string, notify = true) => {
        setNotifications((prev) => {
            const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
            const newUnread = next.filter((n) => !n.read).length;
            window.dispatchEvent(
                new CustomEvent('notifications:count-updated', { detail: newUnread }),
            );
            return next;
        });
        try {
            const res = await apiFetch(`/notifications/${id}/read`, 'PATCH');
            if (res.ok && notify) {
                toast.success('Notification marked as read');
            }
        } catch (error) {
            console.error('Failed to mark as read:', error);
            if (notify) toast.error('Failed to mark notification as read');
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        if (unreadCount === 0) return;
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        window.dispatchEvent(
            new CustomEvent('notifications:count-updated', { detail: 0 }),
        );
        try {
            const res = await apiFetch('/notifications/mark-all-read', 'PATCH');
            if (res.ok) toast.success('All notifications marked as read');
        } catch (error) {
            console.error('Failed to mark all as read:', error);
            toast.error('Failed to mark all as read');
        }
    }, [unreadCount]);

    const deleteNotification = useCallback(async (id: string) => {
        setNotifications((prev) => {
            const next = prev.filter((n) => n.id !== id);
            const newUnread = next.filter((n) => !n.read).length;
            window.dispatchEvent(
                new CustomEvent('notifications:count-updated', { detail: newUnread }),
            );
            return next;
        });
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
            if (!n.read) markAsRead(n.id, false);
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
        searchQuery,
        setSearchQuery,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        handleNavigate,
    };
}
