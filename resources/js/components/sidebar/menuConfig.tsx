import type { LucideIcon } from 'lucide-react';
import {
    ClipboardCheck,
    FileText,
    FileTextIcon,
    LayoutGrid,
    Map,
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
            label: 'Maps',
            href: '/market-supervisor/mapping',
            icon: Map,
        },
        {
            label: 'Inspections',
            href: '/market-supervisor/inspections',
            icon: ClipboardCheck,
        },
    ],

    revenue_clerk_collector: [
        { label: 'Dashboard', href: '/revenue/dashboard', icon: LayoutGrid },
        { label: 'Collections', href: '/revenue/collections', icon: FileText },
    ],
};
