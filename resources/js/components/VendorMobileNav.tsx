import { Link, usePage } from '@inertiajs/react';
import {
    FileCheck,
    Home,
    LayoutGrid,
    PhilippinePeso,
    Wrench,
} from 'lucide-react';
import React from 'react';

import type { SharedData } from '@/types';

export default function VendorMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;
    const vendorApprovalStatus = auth?.user?.vendor?.approval_status;
    const isApproved = vendorApprovalStatus === 'approved';

    // Only render on vendor role
    if (role !== 'vendor') {
        return null;
    }

    const currentUrl = page.url || '';

    // The 5 Exact Primary Vendor Menu Items:
    // 1. Dashboard -> /vendor/dashboard
    // 2. Rental Application -> /vendor/rental-application (or /vendor/mystall if lease active)
    // 3. Bills & Payments -> /vendor/billing
    // 4. Payment History -> /vendor/payment-history
    // 5. Maintenance Tickets -> /vendor/maintenance-tickets
    const navItems = [
        {
            label: 'Dashboard',
            href: '/vendor/dashboard',
            icon: Home,
            active:
                currentUrl === '/vendor/dashboard' ||
                currentUrl.startsWith('/vendor/dashboard?'),
        },
        {
            label: 'Application',
            href: isApproved ? '/vendor/rental-application' : '/vendor/pending-approval',
            icon: FileCheck,
            active:
                currentUrl.startsWith('/vendor/rental-application') ||
                currentUrl.startsWith('/vendor/pending-approval'),
        },
        {
            label: 'Bills',
            href: '/vendor/billing',
            icon: PhilippinePeso,
            active:
                currentUrl === '/vendor/billing' ||
                currentUrl.startsWith('/vendor/billing/bills'),
        },
        {
            label: 'History',
            href: '/vendor/payment-history',
            icon: LayoutGrid,
            active: currentUrl.startsWith('/vendor/payment-history'),
        },
        {
            label: 'Tickets',
            href: '/vendor/maintenance-tickets',
            icon: Wrench,
            active: currentUrl.startsWith('/vendor/maintenance-tickets'),
        },
    ];

    return (
        <nav
            aria-label="Mobile Bottom Navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pointer-events-auto"
        >
            <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            prefetch="hover"
                            cacheFor="30s"
                            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] min-w-[44px] py-1 transition-colors select-none ${
                                item.active
                                    ? 'text-blue-600 dark:text-blue-400 font-bold'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                            }`}
                        >
                            <div
                                className={`relative p-1 rounded-xl transition-all ${
                                    item.active
                                        ? 'bg-blue-50 dark:bg-blue-950/60'
                                        : ''
                                }`}
                            >
                                <Icon
                                    className={`w-5 h-5 transition-transform ${
                                        item.active ? 'scale-110' : ''
                                    }`}
                                />
                            </div>
                            <span className="text-[9px] tracking-tight truncate max-w-full font-medium">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
