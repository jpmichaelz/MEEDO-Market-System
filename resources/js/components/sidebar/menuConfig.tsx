import type { LucideIcon } from 'lucide-react';
import {
    BellRing,
    FileChartPie,
    FileText,
    FileTextIcon,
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
        { label: 'Dashboard', href: '/head/dashboard', icon: LayoutGrid },
        {
            label: 'Manage Users',
            href: '/head/manage-users',
            icon: Users2Icon,
            children: [
                { label: 'Vendors', href: '/head/manage-users?role=vendor' },
                {
                    label: 'Market Supervisors',
                    href: '/head/manage-users?role=market_supervisor',
                },
                {
                    label: 'Revenue Clerk Collector',
                    href: '/head/manage-users?role=revenue_clerk_collector',
                },
            ],
        },
        { label: 'Reports', href: '/head/reports', icon: FileText },
    ],

    vendor: [
        { label: 'Dashboard', href: '/vendor/dashboard', icon: LayoutGrid },
        { label: 'My Stall', href: '/vendor/stall', icon: ShoppingCart },
        {
            label: 'Letter of Intent',
            href: '/vendor/LetterOfIntent/letter-of-intent',
            icon: FileTextIcon,
        },
    ],

    market_supervisor: [
        {
            label: 'Dashboard',
            href: '/market-supervisor/dashboard',
            icon: LayoutGrid,
        },
        {
            label: 'Manage Vendors',
            href: '/market-supervisor/manage-vendors',
            icon: UsersIcon,
        },
        {
            label: 'Manage Payments',
            href: '/market-supervisor/manage-payments',
            icon: PhilippinePeso,
        },
        {
            label: 'Maps',
            href: '/market-supervisor/mapping',
            icon: Map,
        },
        {
            label: 'Reports',
            href: '/market-supervisor/payment-reports',
            icon: FileChartPie,
        },
        {
            label: 'Notification',
            href: '/market-supervisor/notification',
            icon: BellRing,
        },
    ],

    revenue_clerk_collector: [
        { label: 'Dashboard', href: '/revenue/dashboard', icon: LayoutGrid },
        { label: 'Collections', href: '/revenue/collections', icon: FileText },
    ],
};
