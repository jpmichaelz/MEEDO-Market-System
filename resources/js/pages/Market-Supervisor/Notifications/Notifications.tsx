import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Bell,
    Check,
    CheckCircle,
    Clock,
    DollarSign,
    FileText,
    Store,
    User,
    X,
} from 'lucide-react';

interface Notification {
    id: string;
    type: 'success' | 'warning' | 'info' | 'error';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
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
    {
        title: 'Dashboard',
        href: '/market-supervisor/dashboard',
    },
    {
        title: 'Notifications',
        href: '/market-supervisor/notifications',
    },
];

export default function NotificationsPage() {
    const notifications: Notification[] = [
        {
            id: '1',
            type: 'success',
            title: 'Application Approved',
            message:
                "John Doe's stall application has been approved successfully.",
            timestamp: '2 hours ago',
            read: false,
            details: {
                applicant: 'John Doe',
                stall: 'Stall A-15 (Food Court)',
                amount: '₱5,000/month',
                date: 'March 22, 2026',
                reference: 'APP-2026-0015',
                status: 'Approved',
            },
        },
        {
            id: '2',
            type: 'warning',
            title: 'Payment Overdue',
            message: 'Maria Santos has an overdue payment for Stall B-08.',
            timestamp: '5 hours ago',
            read: false,
            details: {
                applicant: 'Maria Santos',
                stall: 'Stall B-08 (Fashion Section)',
                amount: '₱3,500 overdue',
                date: 'Due: March 15, 2026',
                reference: 'PAY-2026-0042',
                status: 'Overdue',
            },
        },
        {
            id: '3',
            type: 'info',
            title: 'New Application Received',
            message: 'A new stall application has been submitted for review.',
            timestamp: '1 day ago',
            read: true,
            details: {
                applicant: 'Roberto Reyes',
                stall: 'Stall C-22 (Electronics)',
                amount: '₱7,000/month',
                date: 'March 21, 2026',
                reference: 'APP-2026-0016',
                status: 'Pending Review',
            },
        },
        {
            id: '4',
            type: 'error',
            title: 'Document Verification Failed',
            message:
                'Application document verification failed for incomplete requirements.',
            timestamp: '2 days ago',
            read: true,
            details: {
                applicant: 'Ana Lopez',
                stall: 'Stall D-05 (Services)',
                amount: '₱4,500/month',
                date: 'March 20, 2026',
                reference: 'APP-2026-0014',
                status: 'Verification Failed',
            },
        },
        {
            id: '5',
            type: 'success',
            title: 'Payment Received',
            message: 'Monthly rental payment received from Carlos Mendoza.',
            timestamp: '3 days ago',
            read: true,
            details: {
                applicant: 'Carlos Mendoza',
                stall: 'Stall A-03 (Food Court)',
                amount: '₱5,000 paid',
                date: 'March 19, 2026',
                reference: 'PAY-2026-0041',
                status: 'Paid',
            },
        },
        {
            id: '6',
            type: 'info',
            title: 'System Maintenance Scheduled',
            message: 'System maintenance is scheduled for this weekend.',
            timestamp: '4 days ago',
            read: true,
            details: {
                date: 'March 25-26, 2026',
                status: 'Scheduled',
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
                return <X className="w-5 h-5 text-red-500" />;
            default:
                return <Bell className="w-5 h-5 text-blue-500" />;
        }
    };

    const getTypeBgColor = (type: string) => {
        switch (type) {
            case 'success':
                return 'bg-green-50 border-green-200';
            case 'warning':
                return 'bg-yellow-50 border-yellow-200';
            case 'error':
                return 'bg-red-50 border-red-200';
            default:
                return 'bg-blue-50 border-blue-200';
        }
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifications" />

            <div className="container mx-auto p-6">
                <div className="bg-white rounded-lg shadow-sm">
                    {/* Header */}
                    <div className="border-b border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    Notifications
                                </h1>
                                <p className="text-gray-600">
                                    Stay updated with market activities
                                </p>
                            </div>
                            {unreadCount > 0 && (
                                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                                    {unreadCount} unread
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="border-b border-gray-200 p-4">
                        <div className="flex space-x-4">
                            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
                                All ({notifications.length})
                            </button>
                            <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">
                                Unread ({unreadCount})
                            </button>
                            <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">
                                Applications
                            </button>
                            <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">
                                Payments
                            </button>
                            <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">
                                System
                            </button>
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="p-4 space-y-3">
                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`bg-white border rounded-lg p-4 hover:shadow-md transition-all ${
                                    !notification.read
                                        ? 'border-blue-200 bg-blue-50'
                                        : 'border-gray-200'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4 flex-1">
                                        {/* Icon */}
                                        <div className="flex-shrink-0">
                                            {getIcon(notification.type)}
                                        </div>

                                        {/* Main Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center space-x-2 mb-1">
                                                <h3 className="font-semibold text-gray-900 truncate">
                                                    {notification.title}
                                                </h3>
                                                {!notification.read && (
                                                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full flex-shrink-0">
                                                        New
                                                    </span>
                                                )}
                                            </div>

                                            {/* Details in single row */}
                                            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-1">
                                                {notification.details
                                                    ?.applicant && (
                                                    <span className="flex items-center space-x-1">
                                                        <User className="w-3 h-3" />
                                                        <span>
                                                            {
                                                                notification
                                                                    .details
                                                                    .applicant
                                                            }
                                                        </span>
                                                    </span>
                                                )}
                                                {notification.details
                                                    ?.stall && (
                                                    <span className="flex items-center space-x-1">
                                                        <Store className="w-3 h-3" />
                                                        <span>
                                                            {
                                                                notification
                                                                    .details
                                                                    .stall
                                                            }
                                                        </span>
                                                    </span>
                                                )}
                                                {notification.details
                                                    ?.amount && (
                                                    <span className="flex items-center space-x-1">
                                                        <DollarSign className="w-3 h-3" />
                                                        <span>
                                                            {
                                                                notification
                                                                    .details
                                                                    .amount
                                                            }
                                                        </span>
                                                    </span>
                                                )}
                                                {notification.details
                                                    ?.reference && (
                                                    <span className="flex items-center space-x-1">
                                                        <FileText className="w-3 h-3" />
                                                        <span>
                                                            {
                                                                notification
                                                                    .details
                                                                    .reference
                                                            }
                                                        </span>
                                                    </span>
                                                )}
                                            </div>

                                            {/* Status and timestamp */}
                                            <div className="flex items-center space-x-4 text-sm">
                                                {notification.details
                                                    ?.status && (
                                                    <span
                                                        className={`px-2 py-1 rounded text-xs font-medium ${
                                                            notification.details
                                                                .status ===
                                                            'Approved'
                                                                ? 'bg-green-100 text-green-800'
                                                                : notification
                                                                        .details
                                                                        .status ===
                                                                    'Overdue'
                                                                  ? 'bg-red-100 text-red-800'
                                                                  : notification
                                                                          .details
                                                                          .status ===
                                                                      'Paid'
                                                                    ? 'bg-green-100 text-green-800'
                                                                    : notification
                                                                            .details
                                                                            .status ===
                                                                        'Pending Review'
                                                                      ? 'bg-yellow-100 text-yellow-800'
                                                                      : notification
                                                                              .details
                                                                              .status ===
                                                                          'Verification Failed'
                                                                        ? 'bg-red-100 text-red-800'
                                                                        : notification
                                                                                .details
                                                                                .status ===
                                                                            'Scheduled'
                                                                          ? 'bg-blue-100 text-blue-800'
                                                                          : 'bg-gray-100 text-gray-800'
                                                        }`}
                                                    >
                                                        {
                                                            notification.details
                                                                .status
                                                        }
                                                    </span>
                                                )}
                                                <span className="text-gray-500 flex items-center space-x-1">
                                                    <Clock className="w-3 h-3" />
                                                    <span>
                                                        {notification.timestamp}
                                                    </span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center space-x-2 ml-4">
                                        {!notification.read && (
                                            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                                                <Check className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button className="p-2 text-gray-400 hover:text-gray-600">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Load More */}
                    <div className="p-4 border-t border-gray-200">
                        <button className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium">
                            Load More Notifications
                        </button>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
