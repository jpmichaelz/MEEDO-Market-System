import { useRealTimeNotifications } from '@/hooks/useRealTimeNotifications';
import { usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';

import './notification-bell.css';
import NotificationDropdown from './notification-dropdown';

interface NotificationBellProps {
    className?: string;
}

export default function NotificationBell({ className }: NotificationBellProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const { auth } = usePage<SharedData>().props;

    // Enable real-time notifications
    useRealTimeNotifications({
        enabled: !!auth?.user,
        pollingInterval: 30000,
        showToastOnNew: true,
    });

    useEffect(() => {
        if (!auth?.user) return;

        const fetchAndUpdateCount = async () => {
            try {
                const response = await fetch('/notifications/unread-count', {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                });
                const data = await response.json();
                setUnreadCount(data.unread_count || 0);
            } catch (error) {
                console.error('Failed to fetch unread count:', error);
            }
        };

        fetchAndUpdateCount();
        const interval = setInterval(fetchAndUpdateCount, 30000);
        return () => clearInterval(interval);
    }, [auth?.user]);

    // Refresh count when dropdown is closed (in case notifications were marked as read)
    useEffect(() => {
        if (!isOpen && auth?.user) {
            const fetchAndUpdateCount = async () => {
                try {
                    const response = await fetch(
                        '/notifications/unread-count',
                        {
                            headers: {
                                Accept: 'application/json',
                                'X-Requested-With': 'XMLHttpRequest',
                            },
                        },
                    );
                    const data = await response.json();
                    setUnreadCount(data.unread_count || 0);
                } catch (error) {
                    console.error('Failed to fetch unread count:', error);
                }
            };

            fetchAndUpdateCount();
        }
    }, [isOpen, auth?.user]);

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon" // Use "icon" for a perfectly centered circular button
                    className={cn(
                        'relative rounded-full h-12 w-12 transition-all duration-300',
                        'hover:bg-slate-100 hover:text-blue-600',
                        isOpen && 'bg-slate-100',
                        className,
                    )}
                >
                    <Bell
                        className={cn(
                            'h-9 w-9 transition-transform duration-300',
                            unreadCount > 0 && 'animate-bell-ring',
                        )}
                    />

                    {/* Modernized Floating Badge */}
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 ring-2 ring-white dark:ring-slate-900"></span>
                        </span>
                    )}

                    {/* Count badge for higher numbers */}
                    {unreadCount > 1 && (
                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <NotificationDropdown onClose={() => setIsOpen(false)} />
        </DropdownMenu>
    );
}
