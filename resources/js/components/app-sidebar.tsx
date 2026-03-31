import { Link, usePage } from '@inertiajs/react';
import { Archive, FileCheck, FileText, LayoutGrid } from 'lucide-react';

import { NavMain } from '@/components/nav-main';
import type { MenuItem } from '@/components/sidebar/menuConfig';
import { sidebarMenus } from '@/components/sidebar/menuConfig';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
} from '@/components/ui/sidebar';
import SystemLogoWhite from '@/pages/Landing-Page/SystemLogoWhite';
import { home } from '@/routes';
import PaymentHistory from '@/routes/vendor/payment-history';
import rentalApplication from '@/routes/vendor/rental-application';
import type { NavItem } from '@/types';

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

    // Add Rental Application and Payment History menus for approved vendors
    const menuItems: MenuItem[] = [...baseMenuItems];
    if (role === 'vendor' && vendorApprovalStatus === 'approved') {
        const rentalApplicationMenu: MenuItem = {
            label: 'Rental Application',
            href: rentalApplication.index().url,
            icon: FileCheck,
        };

        const paymentHistoryMenu: MenuItem = {
            label: 'Payment History',
            href: PaymentHistory.index().url,
            icon: LayoutGrid,
        };

        // Add rental application menu after Letter of Intent
        const letterOfIntentIndex = menuItems.findIndex(
            (item) => item.label === 'Letter of Intent',
        );
        if (letterOfIntentIndex !== -1) {
            menuItems.splice(
                letterOfIntentIndex + 1,
                0,
                rentalApplicationMenu,
                paymentHistoryMenu,
            );
        } else {
            menuItems.push(rentalApplicationMenu, paymentHistoryMenu);
        }
    }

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

    const footerNavItems: NavItem[] = [
        {
            title: 'Archive',
            href: '/archive',
            icon: Archive,
        },
        {
            title: 'Logs',
            href: '/logs',
            icon: FileText,
        },
    ];

    return (
        <Sidebar
            collapsible="icon"
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground [&_[data-sidebar=sidebar]]:border-r [&_[data-sidebar=sidebar]]:border-sidebar-border [&_[data-sidebar=sidebar]]:bg-sidebar [&_[data-sidebar=sidebar]]:text-sidebar-foreground"
        >
            <SidebarHeader className="p-6 mt-4">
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
