import type { LucideIcon } from 'lucide-react';
import {
    ClipboardCheck,
    FileText,
    LayoutGrid,
    ShoppingCart,
    Users2Icon,
} from 'lucide-react';

export interface MenuItem {
    label: string;
    href: string;
    icon?: LucideIcon;
}

export const sidebarMenus: Record<string, MenuItem[]> = {
    head: [
        { label: 'Dashboard', href: '/head/dashboard', icon: LayoutGrid },
        { label: 'Manage Users', href: '/head/manage-users', icon: Users2Icon },
        { label: 'Reports', href: '/head/reports', icon: FileText },
    ],

    vendor: [
        { label: 'Dashboard', href: '/vendor/dashboard', icon: LayoutGrid },
        { label: 'My Stall', href: '/vendor/stall', icon: ShoppingCart },
    ],

    market_supervisor: [
        {
            label: 'Dashboard',
            href: '/market-supervisor/dashboard',
            icon: LayoutGrid,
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
