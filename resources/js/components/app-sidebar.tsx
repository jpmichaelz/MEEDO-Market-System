import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { sidebarMenus, type MenuItem } from '@/components/sidebar/menuConfig';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid } from 'lucide-react';

import AppLogo from './app-logo';

interface PageProps {
    auth: {
        user: {
            role: string;
        };
    };
    errors?: Record<string, string>;
}

export function AppSidebar() {
    const page = usePage().props as PageProps;
    const auth = page.auth;
    const role = auth.user.role;

    const menuItems: MenuItem[] = sidebarMenus[role] ?? [];

    const mainNavItems: NavItem[] = menuItems.map((item) => ({
        title: item.label,
        href: item.href,
        icon: item.icon || LayoutGrid,
        children: item.children?.map((child) => ({
            title: child.label,
            href: child.href,
            icon: child.icon,
        })),
    }));
    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-gray-200 bg-white text-gray-900 [&_[data-sidebar=sidebar]]:border-r [&_[data-sidebar=sidebar]]:border-gray-200 [&_[data-sidebar=sidebar]]:bg-white [&_[data-sidebar=sidebar]]:text-gray-900"
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="2xl" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <div className="mx-4 border-b border-gray-200"></div>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
