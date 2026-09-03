import { Link, usePage } from '@inertiajs/react';
import {
    FileCheck,
    LayoutGrid,
    PhilippinePeso,
    Store,
    User,
    Wrench,
} from 'lucide-react';
import React, { useState } from 'react';

import { MobileActionSheet } from '@/components/mobile-nav/MobileActionSheet';
import type { SharedData } from '@/types';

export default function VendorMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;
    const vendorApprovalStatus = auth?.user?.vendor?.approval_status;
    const isApproved = vendorApprovalStatus === 'approved';
    const navigationBadges = page.props?.navigationBadges || {};
    const [sheetOpen, setSheetOpen] = useState(false);

    // Only render for vendor role
    if (role !== 'vendor') {
        return null;
    }

    const currentUrl = page.url || '';

    // Maintenance ticket badge count
    const ticketBadgeCount = navigationBadges['maintenanceTickets'] || 0;

    // 5 Clean, High-Priority Vendor Tabs:
    // 1. Home -> /vendor/dashboard
    // 2. My Stall -> /vendor/mystall (or /vendor/rental-application if not yet approved)
    // 3. Payments -> /vendor/billing (Bills & Payments hub)
    // 4. Tickets -> /vendor/maintenance-tickets
    // 5. Account -> Slide-up Account Sheet
    const navTabs = [
        {
            label: 'Home',
            href: '/vendor/dashboard',
            icon: LayoutGrid,
            active:
                currentUrl === '/vendor/dashboard' ||
                currentUrl.startsWith('/vendor/dashboard?'),
        },
        {
            label: isApproved ? 'My Stall' : 'Apply',
            href: isApproved ? '/vendor/mystall' : '/vendor/rental-application',
            icon: isApproved ? Store : FileCheck,
            active:
                currentUrl.startsWith('/vendor/mystall') ||
                currentUrl.startsWith('/vendor/rental-application') ||
                currentUrl.startsWith('/vendor/pending-approval'),
        },
        {
            label: 'Payments',
            href: '/vendor/billing',
            icon: PhilippinePeso,
            active:
                currentUrl.startsWith('/vendor/billing') ||
                currentUrl.startsWith('/vendor/payment-history'),
        },
        {
            label: 'Tickets',
            href: '/vendor/maintenance-tickets',
            icon: Wrench,
            badge: ticketBadgeCount,
            badgeVariant: 'warning' as const,
            active: currentUrl.startsWith('/vendor/maintenance-tickets'),
        },
    ];

    return (
        <>
            <nav
                aria-label="Vendor Mobile Navigation"
                className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.3)] pointer-events-auto"
            >
                <div className="grid grid-cols-5 h-14 max-w-md mx-auto px-1 items-center">
                    {navTabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <Link
                                key={tab.label}
                                href={tab.href}
                                prefetch="hover"
                                cacheFor="30s"
                                className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-all select-none group cursor-pointer ${
                                    tab.active
                                        ? 'text-blue-600 dark:text-blue-400 font-bold'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                                }`}
                            >
                                <div
                                    className={`relative p-1 rounded-xl transition-all duration-200 ${
                                        tab.active
                                            ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 shadow-xs'
                                            : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50'
                                    }`}
                                >
                                    <Icon
                                        className={`size-5 transition-transform duration-200 ${
                                            tab.active ? 'scale-105 stroke-[2.25]' : 'stroke-[1.75]'
                                        }`}
                                    />
                                    {tab.badge && tab.badge > 0 ? (
                                        <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center bg-amber-500 text-white shadow-xs">
                                            {tab.badge > 9 ? '9+' : tab.badge}
                                        </span>
                                    ) : null}
                                </div>
                                <span className="text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5">
                                    {tab.label}
                                </span>
                            </Link>
                        );
                    })}

                    {/* Tab 5: Account & Support Sheet */}
                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        aria-label="Open Account & Menu"
                        className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-all select-none group cursor-pointer ${
                            sheetOpen
                                ? 'text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                        }`}
                    >
                        <div
                            className={`relative p-1 rounded-xl transition-all duration-200 ${
                                sheetOpen
                                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400'
                                    : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50'
                            }`}
                        >
                            <User
                                className={`size-5 transition-transform duration-200 ${
                                    sheetOpen ? 'scale-105 stroke-[2.25]' : 'stroke-[1.75]'
                                }`}
                            />
                        </div>
                        <span className="text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5">
                            Account
                        </span>
                    </button>
                </div>
            </nav>

            {/* Slide-Up Action Sheet */}
            <MobileActionSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                title="Vendor Account & Menu"
            />
        </>
    );
}
