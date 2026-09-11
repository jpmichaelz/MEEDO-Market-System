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
    const { auth, unread_notifications_count, pending_toasts } = usePage<SharedData>().props;

    const { unreadCount, setUnreadCount, checkForNewNotifications } =
        useRealTimeNotifications({
            enabled: !!auth?.user,
            initialCount: unread_notifications_count ?? 0,
            initialPendingToasts: pending_toasts ?? [],
            pollingInterval: 60000,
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
                    aria-label="Notifications"
                    className={cn(
                        'relative rounded-xl h-10 w-10 md:h-11 md:w-11 transition-all duration-200',
                        'hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400',
                        'focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-hidden',
                        isOpen &&
                            'bg-blue-50/80 dark:bg-slate-800 text-blue-600 dark:text-blue-400',
                        className,
                    )}
                >
                    <Bell
                        className={cn(
                            'h-5 w-5 md:h-5.5 md:w-5.5 text-slate-600 dark:text-slate-300 transition-transform duration-300',
                            unreadCount > 0 &&
                                'animate-bell-ring text-blue-600 dark:text-blue-400',
                        )}
                    />

                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs ring-2 ring-white dark:ring-slate-900">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-60"></span>
                            <span className="relative">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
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
