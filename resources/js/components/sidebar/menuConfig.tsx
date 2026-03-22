import { dashboard as headDashboard, manageUsers } from '@/routes/head';
import marketSupervisorRoutes from '@/routes/market-supervisor';
import { dashboard as rccDashboard } from '@/routes/rcc';
import { dashboard as vendorDashboard } from '@/routes/vendor';
import letterOfIntent from '@/routes/vendor/letter-of-intent';
import type { LucideIcon } from 'lucide-react';
import {
    BellRing,
    FileChartPie,
    FileCheck,
    FileText,
    FileTextIcon,
    FileWarning,
    LayoutGrid,
    Map,
    PhilippinePeso,
    ShoppingCart,
    Users2Icon,
    UsersIcon,
} from 'lucide-react';

export interface MenuItem {
    label: string;
    href?: string;
    icon?: LucideIcon;
    children?: MenuItem[];
}

export const sidebarMenus: Record<string, MenuItem[]> = {
    head: [
        { label: 'Dashboard', href: headDashboard().url, icon: LayoutGrid },
        {
            label: 'Manage Users',
            href: manageUsers().url,
            icon: Users2Icon,
            children: [
                {
                    label: 'Vendors',
                    href: manageUsers({ query: { role: 'vendor' } }).url,
                },
                {
                    label: 'Market Supervisors',
                    href: manageUsers({ query: { role: 'market_supervisor' } })
                        .url,
                },
                {
                    label: 'Revenue Clerk Collector',
                    href: manageUsers({
                        query: { role: 'revenue_clerk_collector' },
                    }).url,
                },
            ],
        },
        { label: 'Reports', href: '/head/reports', icon: FileText },
    ],

    vendor: [
        { label: 'Dashboard', href: vendorDashboard().url, icon: LayoutGrid },
        { label: 'My Stall', href: '/vendor/stall', icon: ShoppingCart },
        {
            label: 'Letter of Intent',
            href: letterOfIntent.index().url,
            icon: FileTextIcon,
        },
    ],

    market_supervisor: [
        {
            label: 'Dashboard',
            href: marketSupervisorRoutes.dashboard().url,
            icon: LayoutGrid,
        },
        {
            label: 'Manage Vendors',
            href: marketSupervisorRoutes.manageVendors.index().url,
            icon: UsersIcon,
        },
        {
            label: 'Payments History',
            href: marketSupervisorRoutes.payment.index().url,
            icon: PhilippinePeso,
        },
        {
            label: 'Rental Applications',
            href: '/market-supervisor/rental-applications',
            icon: FileCheck,
        },
        {
            label: 'Maps',
            href: '/market-supervisor/stall-mapping',
            icon: Map,
        },
        {
            label: 'Vendor Compliance',
            href: '/market-supervisor/vendor-compliance',
            icon: FileWarning,
        },
        {
            label: 'Notifications',
            href: '/market-supervisor/notifications',
            icon: BellRing,
        },
        {
            label: 'Reports & Analytics',
            href: marketSupervisorRoutes.paymentReports.index().url,
            icon: FileChartPie,
        },
    ],

    revenue_clerk_collector: [
        { label: 'Dashboard', href: rccDashboard().url, icon: LayoutGrid },
        {
            label: 'Payment Transaction',
            href: '/rcc/payment-transaction',
            icon: FileText,
        },
        {
            label: 'Payments History',
            href: '/rcc/payments-history',
            icon: PhilippinePeso,
        },
    ],
};
