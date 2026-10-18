import { OfflineSyncBadge } from '@/components/OfflineSyncBadge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import type { SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { NotificationBell } from './notifications';

export function NavUser() {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    const canSyncOffline = [
        'revenue_clerk_collector',
        'market_supervisor',
        'head',
        'admin',
    ].includes(user?.role || '');

    return (
        <div className="flex items-center gap-2">
            {/* Offline Outbox & Sync Badge - only for operational staff who have offline masterlist access */}
            {canSyncOffline && <OfflineSyncBadge />}

            {/* Notification Bell - Available for all users with dynamic count */}
            <NotificationBell />

            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        aria-label="User profile menu"
                        className="
                            group
                            flex
                            items-center
                            gap-2.5
                            rounded-xl
                            border border-slate-200/90 dark:border-slate-800
                            bg-white/90 dark:bg-slate-900/90
                            p-1 md:px-2.5 md:py-1.5
                            text-left
                            shadow-2xs
                            transition-all
                            duration-150
                            hover:border-blue-300 dark:hover:border-blue-700
                            hover:bg-blue-50/50 dark:hover:bg-slate-800/60
                            data-[state=open]:border-blue-500/50
                            data-[state=open]:bg-blue-50/60 dark:data-[state=open]:bg-slate-800/80
                            cursor-pointer
                            min-h-[44px] min-w-[44px] justify-center md:justify-start
                        "
                    >
                        <UserInfo user={user} />
                        <ChevronDown className="hidden md:block size-3.5 text-slate-400 dark:text-slate-500 transition-transform duration-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-data-[state=open]:rotate-180" />
                    </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                    align="end"
                    sideOffset={8}
                    side="bottom"
                    className="
                        w-64
                        overflow-hidden
                        rounded-xl
                        border border-slate-200/90 dark:border-slate-800
                        bg-white/95 dark:bg-slate-900/95
                        p-0
                        shadow-xl
                        backdrop-blur-xl
                        animate-in
                        fade-in-0
                        zoom-in-95
                        duration-150
                    "
                >
                    <UserMenuContent user={user} />
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
