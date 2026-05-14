import { Head, Link, usePage } from '@inertiajs/react';
import { Bell, CheckCircle2, Filter, RefreshCw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { SharedData } from '@/types';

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

interface Filters {
    type: string;
    read: string;
    date_from: string;
    date_to: string;
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [selectedNotifications, setSelectedNotifications] = useState<
        string[]
    >([]);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<Filters>({
        type: '',
        read: '',
        date_from: '',
        date_to: '',
    });

    const { props } = usePage<SharedData>();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { auth } = props;

    const fetchNotifications = useCallback(
        async (applyFilters = false) => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (applyFilters) {
                    Object.entries(filters).forEach(([key, value]) => {
                        if (value) params.append(key, value);
                    });
                }

                const response = await fetch(
                    `/notifications${params.toString() ? '?' + params.toString() : ''}`,
                    {
                        headers: {
                            Accept: 'application/json',
                            'X-Requested-With': 'XMLHttpRequest',
                        },
                    },
                );
                const data = await response.json();
                setNotifications(data.notifications || []);
                setUnreadCount(data.unread_count || 0);
            } catch (error) {
                console.error('Failed to fetch notifications:', error);
                setNotifications([]);
            } finally {
                setLoading(false);
            }
        },
        [filters],
    );

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleMarkAsRead = useCallback(async (notificationId: string) => {
        try {
            const response = await fetch(
                `/notifications/${notificationId}/read`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                },
            );

            if (response.ok) {
                setNotifications((prev) =>
                    prev.map((n) =>
                        n.id === notificationId ? { ...n, read: true } : n,
                    ),
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    }, []);

    const handleNotificationClick = useCallback(
        (notification: Notification) => {
            if (!notification.read) {
                handleMarkAsRead(notification.id);
            }

            if (notification.url) {
                window.location.href = notification.url;
            }
        },
        [handleMarkAsRead],
    );

    const handleMarkAllAsRead = async () => {
        try {
            const response = await fetch('/notifications/mark-all-read', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                setNotifications((prev) =>
                    prev.map((n) => ({ ...n, read: true })),
                );
                setUnreadCount(0);
            }
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const handleDelete = async (notificationId: string) => {
        try {
            const response = await fetch(`/notifications/${notificationId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            });

            if (response.ok) {
                const deletedNotification = notifications.find(
                    (n) => n.id === notificationId,
                );
                setNotifications((prev) =>
                    prev.filter((n) => n.id !== notificationId),
                );
                if (deletedNotification && !deletedNotification.read) {
                    setUnreadCount((prev) => Math.max(0, prev - 1));
                }
            }
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    };

    const handleBulkDelete = async () => {
        for (const id of selectedNotifications) {
            await handleDelete(id);
        }
        setSelectedNotifications([]);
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
                return 'bg-red-100 text-red-800 border-red-200';
            case 'normal':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'low':
                return 'bg-gray-100 text-gray-800 border-gray-200';
            default:
                return 'bg-blue-100 text-blue-800 border-blue-200';
        }
    };

    const getTypeColor = (type?: string) => {
        switch (type) {
            case 'OrderCreated':
                return 'bg-green-100 text-green-800';
            case 'ReservationUpdated':
                return 'bg-purple-100 text-purple-800';
            case 'SystemAlert':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <>
            <Head title="Notifications" />

            <div className="max-w-4xl mx-auto p-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Bell className="h-6 w-6" />
                        <h1 className="text-2xl font-bold">Notifications</h1>
                        {unreadCount > 0 && (
                            <Badge variant="destructive" className="ml-2">
                                {unreadCount} unread
                            </Badge>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Filters
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => fetchNotifications()}
                            disabled={loading}
                        >
                            <RefreshCw
                                className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`}
                            />
                            Refresh
                        </Button>

                        {unreadCount > 0 && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleMarkAllAsRead}
                            >
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Mark all read
                            </Button>
                        )}
                    </div>
                </div>

                {/* Filters */}
                {showFilters && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Filter Notifications
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="text-sm font-medium mb-2 block">
                                        Type
                                    </label>
                                    <Select
                                        value={filters.type}
                                        onValueChange={(value) =>
                                            setFilters((prev) => ({
                                                ...prev,
                                                type: value,
                                            }))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">
                                                All types
                                            </SelectItem>
                                            <SelectItem value="OrderCreated">
                                                Order Created
                                            </SelectItem>
                                            <SelectItem value="ReservationUpdated">
                                                Reservation Updated
                                            </SelectItem>
                                            <SelectItem value="SystemAlert">
                                                System Alert
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-2 block">
                                        Status
                                    </label>
                                    <Select
                                        value={filters.read}
                                        onValueChange={(value) =>
                                            setFilters((prev) => ({
                                                ...prev,
                                                read: value,
                                            }))
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">
                                                All status
                                            </SelectItem>
                                            <SelectItem value="0">
                                                Unread
                                            </SelectItem>
                                            <SelectItem value="1">
                                                Read
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-2 block">
                                        From Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={filters.date_from}
                                        onChange={(e) =>
                                            setFilters((prev) => ({
                                                ...prev,
                                                date_from: e.target.value,
                                            }))
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="text-sm font-medium mb-2 block">
                                        To Date
                                    </label>
                                    <Input
                                        type="date"
                                        value={filters.date_to}
                                        onChange={(e) =>
                                            setFilters((prev) => ({
                                                ...prev,
                                                date_to: e.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2 mt-4">
                                <Button
                                    onClick={() => fetchNotifications(true)}
                                >
                                    Apply Filters
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setFilters({
                                            type: '',
                                            read: '',
                                            date_from: '',
                                            date_to: '',
                                        });
                                        fetchNotifications();
                                    }}
                                >
                                    Clear
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Bulk Actions */}
                {selectedNotifications.length > 0 && (
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">
                                    {selectedNotifications.length} notifications
                                    selected
                                </span>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={handleBulkDelete}
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete Selected
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Notifications List */}
                <div className="space-y-3">
                    {loading ? (
                        <div className="text-center py-8">
                            <div className="inline-flex items-center gap-2 text-slate-500">
                                <RefreshCw className="h-4 w-4 animate-spin" />
                                Loading notifications...
                            </div>
                        </div>
                    ) : notifications.length > 0 ? (
                        notifications.map((notification) => (
                            <Card
                                key={notification.id}
                                onClick={() =>
                                    handleNotificationClick(notification)
                                }
                                className={`cursor-pointer transition-all hover:shadow-md ${
                                    !notification.read
                                        ? 'bg-blue-50 border-blue-200'
                                        : ''
                                }`}
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-3">
                                        <Checkbox
                                            checked={selectedNotifications.includes(
                                                notification.id,
                                            )}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    setSelectedNotifications(
                                                        (prev) => [
                                                            ...prev,
                                                            notification.id,
                                                        ],
                                                    );
                                                } else {
                                                    setSelectedNotifications(
                                                        (prev) =>
                                                            prev.filter(
                                                                (id) =>
                                                                    id !==
                                                                    notification.id,
                                                            ),
                                                    );
                                                }
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                        />

                                        <div className="text-lg flex-shrink-0">
                                            {getNotificationIcon(
                                                notification.icon,
                                                notification.type,
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3
                                                        className={`font-semibold text-sm ${!notification.read ? 'text-blue-900' : 'text-slate-900'}`}
                                                    >
                                                        {notification.title}
                                                    </h3>
                                                    <Badge
                                                        className={getTypeColor(
                                                            notification.type,
                                                        )}
                                                        variant="outline"
                                                    >
                                                        {notification.type}
                                                    </Badge>
                                                    <Badge
                                                        className={getPriorityColor(
                                                            notification.priority,
                                                        )}
                                                        variant="outline"
                                                    >
                                                        {notification.priority}
                                                    </Badge>
                                                </div>

                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <span className="text-xs text-slate-500">
                                                        {notification.time}
                                                    </span>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDelete(
                                                                notification.id,
                                                            );
                                                        }}
                                                        className="h-6 w-6 p-0 text-slate-400 hover:text-red-500"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <p className="text-sm text-slate-600 mb-2">
                                                {notification.message}
                                            </p>

                                            {notification.url && (
                                                <Link
                                                    href={notification.url}
                                                    className="text-xs text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    View Details
                                                </Link>
                                            )}
                                        </div>

                                        {!notification.read && (
                                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card>
                            <CardContent className="p-8 text-center">
                                <Bell className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-slate-900 mb-2">
                                    No notifications
                                </h3>
                                <p className="text-slate-500">
                                    You're all caught up! No notifications to
                                    show.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}
