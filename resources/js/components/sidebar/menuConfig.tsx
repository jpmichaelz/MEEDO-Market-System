import type { LucideIcon } from 'lucide-react';
import {
    Archive,
    CircleHelp,
    FileChartPie,
    FileCheck,
    FileText,
    FileTextIcon,
    LayoutGrid,
    Map,
    PhilippinePeso,
    ShoppingCart,
    Users2Icon,
    UsersIcon,
} from 'lucide-react';

import { help } from '@/routes';
import { dashboard as headDashboard, manageUsers } from '@/routes/head';
import marketSupervisorRoutes from '@/routes/market-supervisor';
import { dashboard as rccDashboard } from '@/routes/rcc';
import { dashboard as vendorDashboard } from '@/routes/vendor';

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
        { label: 'Reports & Analytics', href: '/head/reports', icon: FileText },
        { label: 'Archive/Logs', href: '/archive', icon: Archive },
        { label: 'Help & Support', href: help().url, icon: CircleHelp },
    ],

    vendor: [
        { label: 'Dashboard', href: vendorDashboard().url, icon: LayoutGrid },
        { label: 'My Stall', href: '/vendor/mystall', icon: ShoppingCart },
        {
            label: 'Letter of Intent',
            href: '/vendor/LetterOfIntent/letter-of-intent',
            icon: FileTextIcon,
        },
        { label: 'Archive/Logs', href: '/archive', icon: Archive },
        { label: 'Help & Support', href: help().url, icon: CircleHelp },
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
            label: 'Reports & Analytics',
            href: marketSupervisorRoutes.paymentReports.index().url,
            icon: FileChartPie,
        },
        {
            label: 'Payments History',
            href: marketSupervisorRoutes.payment.index().url,
            icon: PhilippinePeso,
        },
        { label: 'Archive/Logs', href: '/archive', icon: Archive },
        { label: 'Help & Support', href: help().url, icon: CircleHelp },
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
        { label: 'Archive/Logs', href: '/archive', icon: Archive },
        { label: 'Help & Support', href: help().url, icon: CircleHelp },
    ],
};
