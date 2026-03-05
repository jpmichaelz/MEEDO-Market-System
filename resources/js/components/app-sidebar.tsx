import { NavMain } from '@/components/nav-main';
import { sidebarMenus, type MenuItem } from '@/components/sidebar/menuConfig';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { LayoutGrid } from 'lucide-react';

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
        description: item.description, // Ensure your types/config include this!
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
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground [&_[data-sidebar=sidebar]]:border-r [&_[data-sidebar=sidebar]]:border-sidebar-border [&_[data-sidebar=sidebar]]:bg-sidebar [&_[data-sidebar=sidebar]]:text-sidebar-foreground"
        >
            <SidebarHeader className="p-6">
                <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-[0.2em]">
                    Platform
                </p>
            </SidebarHeader>

            <SidebarContent className="px-2">
                {/* We pass the items to NavMain where the actual styling happens */}
                <NavMain items={mainNavItems} />
            </SidebarContent>
        </Sidebar>
    );
}
