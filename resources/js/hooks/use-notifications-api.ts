import { router } from '@inertiajs/react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';

interface Notification {
    id: number;
    title: string;
    message: string;
    time: string;
    type: 'new' | 'payment' | 'system' | 'report' | 'success' | 'error';
    read: boolean;
}

interface NotificationsResponse {
    notifications: Notification[];
    unread_count: number;
}

export const useNotificationsAPI = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const knownNotificationIds = useRef<Set<number>>(new Set());
    const isInitialLoad = useRef(true);

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await fetch('/notifications', {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data: NotificationsResponse = await response.json();
            
            // Check for new notifications and trigger toasts
            if (!isInitialLoad.current) {
                data.notifications.forEach(notif => {
                    if (!notif.read && !knownNotificationIds.current.has(notif.id)) {
                        toast.info(notif.title, {
                            description: notif.message,
                            duration: 6000,
                        });
                    }
                });
            }

            // Update known IDs
            data.notifications.forEach(notif => {
                knownNotificationIds.current.add(notif.id);
            });
            isInitialLoad.current = false;

            setNotifications(data.notifications);
            setUnreadCount(data.unread_count);
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
            setError('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await fetch('/notifications/unread-count', {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            setUnreadCount(data.count);
        } catch (err) {
            console.error('Failed to fetch unread count:', err);
        }
    }, []);

    const markAsRead = useCallback(async (notificationId: number) => {
        try {
            const response = await fetch(`/notifications/${notificationId}/read`, {
                method: 'PATCH',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            // Update local state
            setNotifications(prev => 
                prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to mark notification as read:', err);
        }
    }, []);

    const markAllAsRead = useCallback(async () => {
        try {
            const response = await fetch('/notifications/mark-all-read', {
                method: 'PATCH',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            // Update local state
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all notifications as read:', err);
        }
    }, []);

    // Auto-refresh notifications every 30 seconds
    useEffect(() => {
        fetchNotifications();
        
        const interval = setInterval(() => {
            fetchNotifications(); // Changed to fetch full notifications for toasts
        }, 30000);

        return () => clearInterval(interval);
    }, [fetchNotifications]);

    // Listen for Inertia visits to refresh notifications
    useEffect(() => {
        // Note: router.off might not be available in all versions
        // We'll use a cleanup flag pattern instead
        let isActive = true;
        
        const wrappedHandleSuccess = () => {
            if (isActive) {
                fetchUnreadCount();
            }
        };

        router.on('success', wrappedHandleSuccess);

        return () => {
            isActive = false;
        };
    }, [fetchUnreadCount]);

    return {
        notifications,
        unreadCount,
        loading,
        error,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        markAllAsRead,
    };
};
