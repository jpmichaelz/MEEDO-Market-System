import { Link, usePage } from '@inertiajs/react';
import { FileCheck, LayoutGrid, PhilippinePeso } from 'lucide-react';

import type { MenuItem } from '@/components/sidebar/menuConfig';
import { sidebarMenus } from '@/components/sidebar/menuConfig';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
} from '@/components/ui/sidebar';
import SystemLogoWhite from '@/pages/Landing-Page/SystemLogoWhite';
import billing from '@/routes/vendor/billing';
import PaymentHistory from '@/routes/vendor/payment-history';
import rentalApplication from '@/routes/vendor/rental-application';
import type { NavItem } from '@/types';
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

    const baseMenuItems: MenuItem[] = sidebarMenus[role] ?? [];

    let menuItems: MenuItem[] = [...baseMenuItems];

    if (role === 'vendor') {
        const helpItem = baseMenuItems.find(
            (item) => item.label === 'Help & Support',
        );
        const itemsWithoutHelp = baseMenuItems.filter(
            (item) => item.label !== 'Help & Support',
        );

        menuItems = [...itemsWithoutHelp];

        if (vendorApprovalStatus === 'approved') {
            menuItems.push(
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
                    label: 'Payment History',
                    href: PaymentHistory.index().url,
                    icon: LayoutGrid,
                },
            );
        }

        if (helpItem) {
            menuItems.push(helpItem);
        }
    }

    const mainNavItems: NavItem[] = menuItems.map((item) => ({
        title: item.label,
        href: item.href,
        icon: item.icon || LayoutGrid,
        badgeKey: item.badgeKey,
        badgeVariant: item.badgeVariant,
        children: item.children?.map((child) => ({
            title: child.label,
            href: child.href,
            icon: child.icon,
            badgeKey: child.badgeKey,
            badgeVariant: child.badgeVariant,
        })),
    }));

    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground [&_[data-sidebar=sidebar]]:border-r [&_[data-sidebar=sidebar]]:border-sidebar-border [&_[data-sidebar=sidebar]]:bg-sidebar [&_[data-sidebar=sidebar]]:text-sidebar-foreground"
        >
            <SidebarHeader className="p-4 pt-15">
                {/* Logo - Only show on mobile when sidebar is open */}
                <div className="flex-shrink-0 py-2 md:hidden">
                    <Link href={home().url}>
                        <SystemLogoWhite />
                    </Link>
                </div>
            </SidebarHeader>

            <SidebarContent className="px-2">
                {/* We pass the items to NavMain where the actual styling happens */}
                <NavMain items={mainNavItems} />
            </SidebarContent>
        </Sidebar>
    );
}
