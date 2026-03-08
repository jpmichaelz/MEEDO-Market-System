import { DropdownMenuContent } from '@/components/ui/dropdown-menu';
import { useEffect, useState } from 'react';

interface Notification {
    id: number;
    title: string;
    message: string;
    time: string;
    type: 'new' | 'payment' | 'system' | 'report' | 'success' | 'error';
    read: boolean;
}

interface NotificationDropdownProps {
    onClose?: () => void;
}

export default function NotificationDropdown({
    onClose,
}: NotificationDropdownProps) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const response = await fetch('/notifications', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            const data = await response.json();
            setNotifications(data.notifications || []); // Ensure it's always an array
            setUnreadCount(data.unread_count || 0);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            setNotifications([]); // Set to empty array on error
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Refresh every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleMarkAllAsRead = () => {
        // Simple mark all as read - just update local state
        setNotifications((prev) =>
            (prev || []).map((n) => ({ ...n, read: true })),
        );
        setUnreadCount(0);
    };

    const handleViewAll = () => {
        console.log('View all notifications');
        onClose?.();
    };

    const handleNotificationClick = () => {
        // Mark as read logic can be added here if needed
        onClose?.();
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
                            onClick={handleMarkAllAsRead}
                            className="text-[10px] font-semibold text-blue-100 hover:text-white uppercase transition-colors"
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
                            className={`group relative px-4 py-3 cursor-pointer transition-all border-b border-slate-50 last:border-0 hover:bg-slate-50 ${!n.read ? 'bg-blue-50/30' : ''}`}
                            onClick={handleNotificationClick}
                        >
                            <div className="flex gap-3 items-start">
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
                    <button
                        onClick={handleViewAll}
                        className="w-full text-xs font-medium text-slate-600 hover:text-slate-900 py-1.5 rounded-lg hover:bg-white transition-colors"
                    >
                        View all activity
                    </button>
                </div>
            )}
        </DropdownMenuContent>
    );
}
