import type { LucideIcon } from 'lucide-react';
import {
    Archive,
    CircleHelp,
    CreditCard,
    Crown,
    FileChartPie,
    FileCheck,
    FileText,
    LayoutGrid,
    Map,
    PhilippinePeso,
    Shield,
    ShoppingCart,
    Store,
    Users,
    Users2Icon,
    UsersIcon,
    Wrench,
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
    badgeKey?: string;
    badgeVariant?: 'urgent' | 'warning' | 'default';
}

export const defaultSupportMenu: MenuItem[] = [
    { label: 'Activity Logs', href: '/archive', icon: Archive },
    { label: 'Help & Support', href: help().url, icon: CircleHelp },
];

export const supportMenus: Record<string, MenuItem[]> = {
    head: defaultSupportMenu,
    vendor: defaultSupportMenu,
    market_supervisor: defaultSupportMenu,
    revenue_clerk_collector: defaultSupportMenu,
};

export const sidebarMenus: Record<string, MenuItem[]> = {
    head: [
        { label: 'Dashboard', href: headDashboard().url, icon: LayoutGrid },
        {
            label: 'Manage Users',
            href: manageUsers().url,
            icon: Users2Icon,
            badgeKey: 'manageUsers',
            badgeVariant: 'warning',
            children: [
                {
                    label: 'All Users',
                    href: manageUsers().url,
                    icon: Users,
                },
                {
                    label: 'Supervisor',
                    href: manageUsers({ query: { role: 'market_supervisor' } })
                        .url,
                    icon: Shield,
                },
                {
                    label: 'RCC',
                    href: manageUsers({
                        query: { role: 'revenue_clerk_collector' },
                    }).url,
                    icon: CreditCard,
                },
                {
                    label: 'Vendor',
                    href: manageUsers({ query: { role: 'vendor' } }).url,
                    icon: Store,
                },
                {
                    label: 'Head',
                    href: manageUsers({ query: { role: 'head' } }).url,
                    icon: Crown,
                },
            ],
        },
        { label: 'Reports & Analytics', href: '/head/reports', icon: FileText },
    ],

    vendor: [
        { label: 'Dashboard', href: vendorDashboard().url, icon: LayoutGrid },
        { label: 'My Stall', href: '/vendor/mystall', icon: ShoppingCart },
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
            badgeKey: 'manageVendors',
            badgeVariant: 'warning',
        },
        {
            label: 'Rental Applications',
            href: '/market-supervisor/rental-applications',
            icon: FileCheck,
            badgeKey: 'rentalApplications',
            badgeVariant: 'urgent',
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
            badgeKey: 'paymentTransactions',
            badgeVariant: 'urgent',
        },
        {
            label: 'Maintenance',
            href: '/market-supervisor/maintenance-tickets',
            icon: Wrench,
            badgeKey: 'maintenanceTickets',
            badgeVariant: 'warning',
        },
    ],

    revenue_clerk_collector: [
        { label: 'Dashboard', href: rccDashboard().url, icon: LayoutGrid },
        {
            label: 'Payment Transaction',
            href: '/rcc/payment-transaction',
            icon: FileText,
            badgeKey: 'paymentTransactions',
            badgeVariant: 'urgent',
        },
        {
            label: 'Payments History',
            href: '/rcc/payments-history',
            icon: PhilippinePeso,
        },
    ],
};
