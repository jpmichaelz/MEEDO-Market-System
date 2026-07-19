import { usePage } from '@inertiajs/react';
import { ChevronsUpDown } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useIsMobile } from '@/hooks/use-mobile';
import type { SharedData } from '@/types';
import { NotificationBell } from './notifications';

export function NavUser() {
    const { auth } = usePage<SharedData>().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    const user = auth?.user;

    return (
        <div className="flex items-center gap-2">
            {/* Notification Bell - Available for all users with dynamic count */}
            <NotificationBell />

            <SidebarMenu>
                <SidebarMenuItem>
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                            <SidebarMenuButton
                                size="lg"
                                className="
                                    group
                                    relative
                                    rounded-2xl
                                    px-3
                                    py-2
                                    transition-all
                                    duration-300
                                    hover:bg-blue-50
                                    data-[state=open]:bg-blue-100/60
                                    data-[state=open]:shadow-md
                                "
                            >
                                <UserInfo user={user} />
                                <ChevronsUpDown className="ml-auto size-4 text-slate-400 transition-all duration-300 group-hover:text-blue-600 group-data-[state=open]:rotate-180" />
                            </SidebarMenuButton>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                            align="end"
                            sideOffset={12}
                            side={
                                isMobile
                                    ? 'bottom'
                                    : state === 'collapsed'
                                      ? 'right'
                                      : 'top'
                            }
                            className="
                                w-56
                                overflow-hidden
                                rounded-xl
                                border border-blue-100
                                bg-white/90
                                p-0
                                shadow-[0_10px_30px_rgba(0,0,0,0.1)]
                                backdrop-blur-xl
                                animate-in
                                fade-in-0
                                zoom-in-95
                                duration-200
                            "
                        >
                            <UserMenuContent user={user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </SidebarMenuItem>
            </SidebarMenu>
        </div>
    );
}
