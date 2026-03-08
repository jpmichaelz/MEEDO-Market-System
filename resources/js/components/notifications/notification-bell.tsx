import { usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useState } from 'react';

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

// Helper function to get notification count based on user role
const getNotificationCount = (userRole?: string) => {
    switch (userRole) {
        case 'vendor':
            return 2; // Application status + payment reminder
        case 'market_supervisor':
            return 2; // New applications + payments
        case 'head':
            return 2; // New user + system maintenance
        case 'revenue_clerk_collector':
            return 2; // Payment alerts + reports
        default:
            return 0;
    }
};

export default function NotificationBell({ className }: NotificationBellProps) {
    const [isOpen, setIsOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const userRole = auth?.user?.role;

    const notificationCount = getNotificationCount(userRole);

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
                            notificationCount > 0 && 'animate-bell-ring',
                        )}
                    />

                    {/* Modernized Floating Badge */}
                    {notificationCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 ring-2 ring-white dark:ring-slate-900"></span>
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <NotificationDropdown onClose={() => setIsOpen(false)} />
        </DropdownMenu>
    );
}
