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
            className="border-r border-slate-800 dark:border-slate-800 bg-slate-900 dark:bg-[#0f172a] text-white [&_[data-sidebar=sidebar]]:border-r [&_[data-sidebar=sidebar]]:border-slate-800 [&_[data-sidebar=sidebar]]:bg-slate-900 [&_[data-sidebar=sidebar]]:dark:bg-[#0f172a] [&_[data-sidebar=sidebar]]:text-white"
        >
            <SidebarHeader className="p-6">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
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
