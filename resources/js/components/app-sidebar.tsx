import { Link, usePage } from '@inertiajs/react';
import { FileCheck, FileText, LayoutGrid, PhilippinePeso, Wrench } from 'lucide-react';

import type { MenuGroup, MenuItem } from '@/components/sidebar/menuConfig';
import {
    defaultSupportMenu,
    sidebarMenuGroups,
    supportMenus,
} from '@/components/sidebar/menuConfig';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
} from '@/components/ui/sidebar';
import SystemLogoWhite from '@/pages/Landing-Page/SystemLogoWhite';
import billing from '@/routes/vendor/billing';
import documents from '@/routes/vendor/documents';
import rentalApplication from '@/routes/vendor/rental-application';
import type { NavGroup, NavItem } from '@/types';
import { NavMain } from '../components/nav-main';
import { home } from '../routes/index';

interface PageProps {
    auth: {
        user: {
            role: string;
            vendor?: {
                approval_status: 'pending' | 'approved' | 'rejected';
            };
        };
    };
    errors?: Record<string, string>;
}

export function AppSidebar() {
    const page = usePage().props as unknown as PageProps;
    const auth = page.auth;
    const role = auth.user.role;
    const vendorApprovalStatus = auth.user.vendor?.approval_status;

    const baseGroups: MenuGroup[] = sidebarMenuGroups[role] ?? [];
    const groups: MenuGroup[] = baseGroups.map((g) => ({
        ...g,
        items: [...g.items],
    }));

    if (role === 'vendor' && vendorApprovalStatus === 'approved') {
        groups.push({
            label: 'Services & Operations',
            items: [
                {
                    label: 'Rental Application',
                    href: rentalApplication.index().url,
                    icon: FileCheck,
                },
                {
                    label: 'Bills & Payments',
                    href: billing.dashboard().url,
                    icon: PhilippinePeso,
                },
                {
                    label: 'My Documents',
                    href: documents.index().url,
                    icon: FileText,
                },
                {
                    label: 'Stall Repairs',
                    href: '/vendor/maintenance-tickets',
                    icon: Wrench,
                    badgeKey: 'maintenanceTickets',
                    badgeVariant: 'warning',
                },
            ],
        });
    }

    const baseSupportItems: MenuItem[] =
        supportMenus[role] ?? defaultSupportMenu;

    const navGroups: NavGroup[] = groups.map((g) => ({
        title: g.label,
        items: g.items.map((item) => ({
            title: item.label,
            href: item.href,
            icon: item.icon || LayoutGrid,
            badgeKey: item.badgeKey,
            badgeVariant: item.badgeVariant,
            badgeLabel: item.badgeLabel,
            children: item.children?.map((child) => ({
                title: child.label,
                href: child.href,
                icon: child.icon,
                badgeKey: child.badgeKey,
                badgeVariant: child.badgeVariant,
                badgeLabel: child.badgeLabel,
            })),
        })),
    }));

    const supportNavItems: NavItem[] = baseSupportItems.map((item) => ({
        title: item.label,
        href: item.href,
        icon: item.icon || LayoutGrid,
        badgeKey: item.badgeKey,
        badgeVariant: item.badgeVariant,
        badgeLabel: item.badgeLabel,
        children: item.children?.map((child) => ({
            title: child.label,
            href: child.href,
            icon: child.icon,
            badgeKey: child.badgeKey,
            badgeVariant: child.badgeVariant,
            badgeLabel: child.badgeLabel,
        })),
    }));

    const isCompact = role === 'market_supervisor';

    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground [&_[data-sidebar=sidebar]]:border-r [&_[data-sidebar=sidebar]]:border-sidebar-border [&_[data-sidebar=sidebar]]:bg-sidebar [&_[data-sidebar=sidebar]]:text-sidebar-foreground"
        >
            <SidebarHeader
                className={`p-4 pt-4 md:pt-18 ${
                    isCompact ? 'md:p-0 md:pt-18 md:pb-0' : 'md:pt-16'
                }`}
            >
                {/* Logo - Only show on mobile when sidebar is open */}
                <div className="flex-shrink-0 py-2 md:hidden">
                    <Link href={home().url}>
                        <SystemLogoWhite />
                    </Link>
                </div>
            </SidebarHeader>

            <SidebarContent
                className={`px-2 flex flex-col flex-1 ${
                    isCompact
                        ? 'gap-0 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'
                        : ''
                }`}
            >
                {/* We pass the groups to NavMain where categorized section styling happens */}
                <NavMain
                    groups={navGroups}
                    supportItems={supportNavItems}
                    isCompact={isCompact}
                />
            </SidebarContent>
        </Sidebar>
    );
}
