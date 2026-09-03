import { usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRealTimeNotifications } from '@/hooks/useRealTimeNotifications';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';
import { useState } from 'react';

import './notification-bell.css';
import NotificationDropdown from './notification-dropdown';

interface NotificationBellProps {
    className?: string;
}

export default function NotificationBell({ className }: NotificationBellProps) {
    const [isOpen, setIsOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;

    const { unreadCount, setUnreadCount, checkForNewNotifications } =
        useRealTimeNotifications({
            enabled: !!auth?.user,
            initialCount: auth?.user?.unread_notifications_count ?? 0,
            pollingInterval: 30000,
            showToastOnNew: true,
        });

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open);
        // Refresh badge after closing in case items were marked read/deleted
        if (!open && auth?.user) {
            void checkForNewNotifications();
        }
    };

    return (
        <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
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

                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 ring-2 ring-white dark:ring-slate-900"></span>
                        </span>
                    )}

                    {unreadCount > 1 && (
                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <NotificationDropdown
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                onUnreadCountChange={setUnreadCount}
            />
        </DropdownMenu>
    );
}
