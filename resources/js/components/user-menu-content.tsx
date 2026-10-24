import { Link } from '@inertiajs/react';
import { Archive, CircleHelp, LogOut, Settings } from 'lucide-react';

import {
    DropdownMenuGroup,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import { clearOfflineData } from '@/services/offlineDb';
import type { User } from '@/types';

type Props = {
    user: User;
};

const getRoleLabel = (role?: string) => {
    switch (role) {
        case 'admin':
            return 'Administrator';
        case 'revenue_clerk_collector':
            return 'Revenue Collector';
        case 'vendor':
            return 'Registered Vendor';
        case 'head':
            return 'Department Head';
        case 'market_supervisor':
            return 'Market Supervisor';
        default:
            return role ? role.replace(/_/g, ' ') : null;
    }
};

export function UserMenuContent({ user }: Props) {
    const cleanup = useMobileNavigation();
    const roleLabel = getRoleLabel(user.role);

    return (
        <div className="flex flex-col bg-white dark:bg-slate-900 transition-colors duration-200">
            {/* 🔵 Blue Accent Top Bar */}
            <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600" />

            {/* 👤 Profile Section */}
            <div className="px-3.5 py-3">
                <UserInfo user={user} showEmail={true} alwaysShowText={true} />
                {roleLabel && (
                    <div className="mt-1.5 pl-10">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60 tracking-wide shadow-2xs">
                            {roleLabel}
                        </span>
                    </div>
                )}
            </div>

            {/* Divider */}
            <div className="mx-3 h-px bg-slate-200/80 dark:bg-slate-800 transition-colors" />

            {/* Menu Items */}
            <DropdownMenuGroup className="p-1.5 space-y-0.5">
                {/* Settings */}
                <DropdownMenuItem asChild>
                    <Link
                        href={edit()}
                        onClick={cleanup}
                        className="
                            group
                            flex
                            items-center
                            gap-2.5
                            rounded-lg
                            px-2.5
                            py-2
                            text-sm
                            font-semibold
                            text-slate-800
                            dark:text-slate-100
                            transition-all
                            duration-150
                            hover:bg-blue-50/80
                            dark:hover:bg-blue-950/40
                            hover:text-blue-600
                            dark:hover:text-blue-400
                            focus:bg-blue-50/80
                            dark:focus:bg-blue-950/40
                            focus:text-blue-600
                            dark:focus:text-blue-400
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-blue-100/80 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-600 dark:group-hover:text-white group-focus:bg-blue-600 group-focus:text-white">
                            <Settings size={14} />
                        </div>
                        <span className="text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-focus:text-blue-600 dark:group-focus:text-blue-400 transition-colors">
                            Settings
                        </span>
                    </Link>
                </DropdownMenuItem>

                {/* Activity Logs */}
                <DropdownMenuItem asChild>
                    <Link
                        href="/archive"
                        onClick={cleanup}
                        className="
                            group
                            flex
                            items-center
                            gap-2.5
                            rounded-lg
                            px-2.5
                            py-2
                            text-sm
                            font-semibold
                            text-slate-800
                            dark:text-slate-100
                            transition-all
                            duration-150
                            hover:bg-blue-50/80
                            dark:hover:bg-blue-950/40
                            hover:text-blue-600
                            dark:hover:text-blue-400
                            focus:bg-blue-50/80
                            dark:focus:bg-blue-950/40
                            focus:text-blue-600
                            dark:focus:text-blue-400
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-purple-100/80 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-600 dark:group-hover:text-white group-focus:bg-blue-600 group-focus:text-white">
                            <Archive size={14} />
                        </div>
                        <span className="text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-focus:text-blue-600 dark:group-focus:text-blue-400 transition-colors">
                            Activity Logs
                        </span>
                    </Link>
                </DropdownMenuItem>

                {/* Help & Support */}
                <DropdownMenuItem asChild>
                    <Link
                        href="/help"
                        onClick={cleanup}
                        className="
                            group
                            flex
                            items-center
                            gap-2.5
                            rounded-lg
                            px-2.5
                            py-2
                            text-sm
                            font-semibold
                            text-slate-800
                            dark:text-slate-100
                            transition-all
                            duration-150
                            hover:bg-blue-50/80
                            dark:hover:bg-blue-950/40
                            hover:text-blue-600
                            dark:hover:text-blue-400
                            focus:bg-blue-50/80
                            dark:focus:bg-blue-950/40
                            focus:text-blue-600
                            dark:focus:text-blue-400
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-600 dark:group-hover:text-white group-focus:bg-blue-600 group-focus:text-white">
                            <CircleHelp size={14} />
                        </div>
                        <span className="text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-focus:text-blue-600 dark:group-focus:text-blue-400 transition-colors">
                            Help & Support
                        </span>
                    </Link>
                </DropdownMenuItem>

                {/* Logout */}
                <DropdownMenuItem asChild>
                    <Link
                        href={logout()}
                        as="button"
                        method="post"
                        onClick={() => {
                            clearOfflineData();
                        }}
                        className="
                            group
                            flex
                            w-full
                            items-center
                            gap-2.5
                            rounded-lg
                            px-2.5
                            py-2
                            text-sm
                            font-semibold
                            text-slate-800
                            dark:text-slate-100
                            transition-all
                            duration-150
                            hover:bg-red-50/80
                            dark:hover:bg-red-950/40
                            hover:text-red-600
                            dark:hover:text-red-400
                            focus:bg-red-50/80
                            dark:focus:bg-red-950/40
                            focus:text-red-600
                            dark:focus:text-red-400
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-red-100/80 dark:bg-red-900/50 text-red-600 dark:text-red-400 transition-colors group-hover:bg-red-600 group-hover:text-white dark:group-hover:bg-red-600 dark:group-hover:text-white group-focus:bg-red-600 group-focus:text-white">
                            <LogOut size={14} />
                        </div>
                        <span className="text-slate-800 dark:text-slate-100 group-hover:text-red-600 dark:group-hover:text-red-400 group-focus:text-red-600 dark:group-focus:text-red-400 transition-colors">
                            Log out
                        </span>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
        </div>
    );
}
