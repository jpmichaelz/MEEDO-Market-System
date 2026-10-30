import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

export type BreadcrumbItem = {
    title: string;
    href: string;
};

export type NavItem = {
    title: string;
    href?: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
    children?: NavItem[];
    description?: string;
    badgeKey?: string;
    badgeVariant?: 'urgent' | 'warning' | 'default';
    badgeLabel?: string;
};

export type NavGroup = {
    title?: string;
    items: NavItem[];
};
