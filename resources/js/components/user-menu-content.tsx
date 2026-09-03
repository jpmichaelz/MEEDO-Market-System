import {
    DropdownMenuGroup,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';
import type { User } from '@/types';
import { Link } from '@inertiajs/react';
import { Archive, CircleHelp, LogOut, Settings } from 'lucide-react';

type Props = {
    user: User;
};

export function UserMenuContent({ user }: Props) {
    const cleanup = useMobileNavigation();

    return (
        <div className="flex flex-col dark:bg-slate-900 transition-colors duration-300">
            {/* 🔵 Blue Accent Top Bar */}
            <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-blue-400 to-blue-600" />

            {/* 👤 Profile Section */}
            <div className="px-3 py-3">
                <div className="flex items-center gap-2">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </div>

            {/* Divider */}
            <div className="mx-3 h-px bg-slate-200 dark:bg-slate-800 transition-colors duration-300" />

            {/* Menu Items */}
            <DropdownMenuGroup className="p-1.5 space-y-1">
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
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                            transition-all
                            duration-150
                            hover:bg-slate-100
                            dark:hover:bg-slate-800
                            hover:text-slate-900
                            dark:hover:text-white
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:group-hover:bg-blue-600 dark:group-hover:text-white">
                            <Settings size={14} />
                        </div>
                        <span>Settings</span>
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
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                            transition-all
                            duration-150
                            hover:bg-slate-100
                            dark:hover:bg-slate-800
                            hover:text-slate-900
                            dark:hover:text-white
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 transition-colors group-hover:bg-purple-600 group-hover:text-white dark:group-hover:bg-purple-600 dark:group-hover:text-white">
                            <Archive size={14} />
                        </div>
                        <span>Activity Logs</span>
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
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                            transition-all
                            duration-150
                            hover:bg-slate-100
                            dark:hover:bg-slate-800
                            hover:text-slate-900
                            dark:hover:text-white
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:group-hover:bg-emerald-600 dark:group-hover:text-white">
                            <CircleHelp size={14} />
                        </div>
                        <span>Help & Support</span>
                    </Link>
                </DropdownMenuItem>

                {/* Logout */}
                <DropdownMenuItem asChild>
                    <Link
                        href={logout()}
                        as="button"
                        method="post"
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
                            font-medium
                            text-slate-700
                            dark:text-slate-300
                            transition-all
                            duration-150
                            hover:bg-red-50
                            dark:hover:bg-red-950/40
                            hover:text-red-700
                            dark:hover:text-red-300
                            cursor-pointer
                        "
                    >
                        <div className="flex size-7 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 transition-colors group-hover:bg-red-600 group-hover:text-white dark:group-hover:bg-red-600 dark:group-hover:text-white">
                            <LogOut size={14} />
                        </div>
                        <span>Log out</span>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
        </div>
    );
}
