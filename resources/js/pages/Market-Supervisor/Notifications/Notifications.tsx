import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { AlertCircle, Bell, CheckCircle, OctagonAlert } from 'lucide-react';

interface Notification {
    id: string;
    type: 'success' | 'warning' | 'info' | 'error';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    date: string;
    details?: {
        applicant?: string;
        stall?: string;
        amount?: string;
        date?: string;
        reference?: string;
        status?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
    { title: 'Notifications', href: '/market-supervisor/notifications' },
];

export default function NotificationsPage() {
    const notifications: Notification[] = [
        {
            id: '1',
            type: 'info',
            title: 'New application received',
            message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
            timestamp: '10:30 AM',
            read: false,
            date: 'Today',
            details: {
                applicant: 'John Doe',
                stall: 'Stall A-15',
                reference: 'APP-2026-0015',
                status: 'Pending',
            },
        },
        {
            id: '2',
            type: 'success',
            title: 'Application approved',
            message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
            timestamp: '9:15 AM',
            read: false,
            date: 'Today',
            details: {
                applicant: 'Jane Smith',
                stall: 'Stall B-08',
                reference: 'APP-2026-0014',
                status: 'Approved',
            },
        },
        {
            id: '3',
            type: 'info',
            title: 'Payment received',
            message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
            timestamp: 'Yesterday',
            read: true,
            date: 'Yesterday',
            details: {
                applicant: 'Robert Johnson',
                stall: 'Stall C-22',
                amount: '₱5,000',
                reference: 'PAY-2026-0042',
                status: 'Completed',
            },
        },
        {
            id: '4',
            type: 'error',
            title: 'Payment overdue',
            message: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
            timestamp: '30 Jun',
            read: true,
            date: '30 Jun',
            details: {
                applicant: 'Maria Santos',
                stall: 'Stall D-05',
                amount: '₱3,500',
                reference: 'PAY-2026-0041',
                status: 'Overdue',
            },
        },
    ];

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

    const getNotificationBgColor = (type: string, read: boolean) => {
        if (read) {
            switch (type) {
                case 'success':
                    return 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-500/30';
                case 'warning':
                    return 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-500/30';
                case 'error':
                    return 'bg-red-100 dark:bg-red-900/10 border-red-200 dark:border-red-500/30';
                default:
                    return 'bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700';
            }
        } else {
            switch (type) {
                case 'success':
                    return 'bg-green-100 dark:bg-green-900/20 border-green-300 dark:border-green-500/40';
                case 'warning':
                    return 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-500/40';
                case 'error':
                    return 'bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-500/40';
                default:
                    return 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-500/30';
            }
        }
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    const groupedNotifications = notifications.reduce(
        (groups, notification) => {
            const date = notification.date;
            if (!groups[date]) groups[date] = [];
            groups[date].push(notification);
            return groups;
        },
        {} as Record<string, Notification[]>,
    );

    const dateOrder = ['Today', 'Yesterday', '30 Jun'];

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-2 md:p-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-3">
                    {/* Main unified container */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-blue-500/10 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Notifications
                                        </h1>
                                        {unreadCount > 0 && (
                                            <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-500/30 px-2 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400 transition-colors duration-300">
                                                {unreadCount} Unread
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        Stay updated with important system
                                        notifications and alerts.
                                    </p>
                                </div>
                                {unreadCount > 0 && (
                                    <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 font-medium transition-colors duration-200">
                                        Mark all as Read
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Notifications Content */}
                        <div className="p-4 md:p-6">
                            {/* Notifications Grouped by Date */}
                            <div className="space-y-6">
                                {dateOrder.map((date) => (
                                    <div key={date}>
                                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                                            {date}
                                        </h3>
                                        <div className="space-y-3">
                                            {groupedNotifications[date]?.map(
                                                (notification) => (
                                                    <div
                                                        key={notification.id}
                                                        className={`border rounded-lg p-4 transition-colors duration-200 ${getNotificationBgColor(
                                                            notification.type,
                                                            notification.read,
                                                        )}`}
                                                    >
                                                        <div className="flex items-start space-x-3">
                                                            <div className="flex-shrink-0 mt-1">
                                                                {getIcon(
                                                                    notification.type,
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <h4 className="font-medium text-gray-900 dark:text-white">
                                                                        {
                                                                            notification.title
                                                                        }
                                                                    </h4>
                                                                    {!notification.read && (
                                                                        <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                                                                            New
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                                                    {
                                                                        notification.message
                                                                    }
                                                                </p>
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                                                        {
                                                                            notification.timestamp
                                                                        }
                                                                    </span>
                                                                    {notification.details && (
                                                                        <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                                                                            View
                                                                            Details
                                                                        </button>
                                                                    )}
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
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
