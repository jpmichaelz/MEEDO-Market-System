import { Link, usePage } from '@inertiajs/react';
import {
    FileChartPie,
    FileCheck,
    FileX2,
    LayoutGrid,
    Map,
    Menu,
    PhilippinePeso,
    Users,
    Wrench,
} from 'lucide-react';
import { useState } from 'react';

import {
    ActionSheetSection,
    MobileActionSheet,
} from '@/components/mobile-nav/MobileActionSheet';
import marketSupervisorRoutes from '@/routes/market-supervisor';
import type { SharedData } from '@/types';

export default function SupervisorMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;
    const navigationBadges = page.props?.navigationBadges || {};
    const [sheetOpen, setSheetOpen] = useState(false);

    if (role !== 'market_supervisor') {
        return null;
    }

    const currentUrl = page.url || '';

    const pendingApps = navigationBadges['rentalApplications'] || 0;
    const pendingTickets = navigationBadges['maintenanceTickets'] || 0;
    const pendingVendors = navigationBadges['manageVendors'] || 0;
    const pendingTerminations = navigationBadges['contractTerminations'] || 0;
    const pendingPayments = navigationBadges['paymentTransactions'] || 0;

    // 4 High-Frequency Field Tabs + 1 "More" Menu:
    // 1. Overview -> /market-supervisor/dashboard
    // 2. Stall Map -> /market-supervisor/stall-mapping (Immediate 1-tap floor plan access)
    // 3. Applications -> /market-supervisor/rental-applications (Urgent approval queue)
    // 4. Vendors -> /market-supervisor/manage-vendors (Vendor roster & walk-ins)
    // 5. Menu -> Slide-up Action Sheet containing Maintenance Tickets, Tenancy, Finance, Reports, and System tools
    const navTabs = [
        {
            label: 'Overview',
            href: marketSupervisorRoutes.dashboard().url,
            icon: LayoutGrid,
            active:
                currentUrl === marketSupervisorRoutes.dashboard().url ||
                currentUrl.startsWith('/market-supervisor/dashboard?'),
        },
        {
            label: 'Stall Map',
            href: '/market-supervisor/stall-mapping',
            icon: Map,
            active: currentUrl.startsWith('/market-supervisor/stall-mapping'),
        },
        {
            label: 'Applications',
            href: '/market-supervisor/rental-applications',
            icon: FileCheck,
            badge: pendingApps,
            badgeVariant: 'urgent' as const,
            active: currentUrl.startsWith(
                '/market-supervisor/rental-applications',
            ),
        },
        {
            label: 'Vendors',
            href: marketSupervisorRoutes.manageVendors.index().url,
            icon: Users,
            badge: pendingVendors,
            badgeVariant: 'warning' as const,
            active: currentUrl.startsWith('/market-supervisor/manage-vendors'),
        },
    ];

    // Secondary categories organized for Market Supervisor
    const supervisorSections: ActionSheetSection[] = [
        {
            title: 'Maintenance & Facility',
            items: [
                {
                    label: 'Maintenance Tickets',
                    href: '/market-supervisor/maintenance-tickets',
                    icon: Wrench,
                    badgeCount: pendingTickets,
                    badgeVariant: 'warning',
                    description: 'Stall repair requests, issues & assignment',
                },
            ],
        },
        {
            title: 'Tenancy & Enforcement',
            items: [
                {
                    label: 'Contract Terminations',
                    href: '/market-supervisor/contract-terminations',
                    icon: FileX2,
                    badgeCount: pendingTerminations,
                    badgeVariant: 'urgent',
                    description: 'Terminated stalls & evictions',
                },
            ],
        },
        {
            title: 'Finance & Analytics',
            items: [
                {
                    label: 'Payments History & Ledgers',
                    href: marketSupervisorRoutes.payment.index().url,
                    icon: PhilippinePeso,
                    badgeCount: pendingPayments,
                    badgeVariant: 'urgent',
                    description: 'Daily market collections and stall dues',
                },
                {
                    label: 'Reports & Revenue Analytics',
                    href: marketSupervisorRoutes.paymentReports.index().url,
                    icon: FileChartPie,
                    description: 'Financial summaries, graphs & metrics',
                },
            ],
        },
    ];

    const hasAnyMenuBadge =
        pendingTickets > 0 || pendingTerminations > 0 || pendingPayments > 0;

    return (
        <>
            <nav
                aria-label="Market Supervisor Mobile Navigation"
                className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-950 border-t border-slate-200/90 dark:border-slate-800/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-8px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pointer-events-auto transition-colors duration-200"
            >
                <div className="grid grid-cols-5 h-14 max-w-md mx-auto px-1 items-stretch">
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
                                {/* Top Active Accent Pill */}
                                {tab.active && (
                                    <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                                )}

                                <div
                                    className={`relative p-1 rounded-xl transition-all duration-200 ${
                                        tab.active
                                            ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                            : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50'
                                    }`}
                                >
                                    <Icon
                                        className={`size-5 transition-transform duration-200 ${
                                            tab.active
                                                ? 'scale-105 stroke-[2.25]'
                                                : 'stroke-[1.75]'
                                        }`}
                                    />
                                    {tab.badge && tab.badge > 0 ? (
                                        <span
                                            className={`absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center text-white ring-2 ring-white dark:ring-slate-950 shadow-xs ${
                                                tab.badgeVariant === 'urgent'
                                                    ? 'bg-red-500'
                                                    : 'bg-amber-500'
                                            }`}
                                        >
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

                    {/* Tab 5: Categorized Supervisor Operations Menu */}
                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        aria-label="Open Supervisor Operations Menu"
                        className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 transition-all select-none group cursor-pointer ${
                            sheetOpen
                                ? 'text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                        }`}
                    >
                        {sheetOpen && (
                            <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                        )}

                        <div
                            className={`relative p-1 rounded-xl transition-all duration-200 ${
                                sheetOpen
                                    ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                    : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50'
                            }`}
                        >
                            <Menu
                                className={`size-5 transition-transform duration-200 ${
                                    sheetOpen
                                        ? 'scale-105 stroke-[2.25]'
                                        : 'stroke-[1.75]'
                                }`}
                            />
                            {hasAnyMenuBadge ? (
                                <span className="absolute -top-0.5 -right-0.5 flex size-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full size-2.5 bg-red-500 ring-2 ring-white dark:ring-slate-950" />
                                </span>
                            ) : null}
                        </div>
                        <span className="text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5">
                            More
                        </span>
                    </button>
                </div>
            </nav>

            {/* Slide-Up Action Sheet with Categorized Management Tools */}
            <MobileActionSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                title="Supervisor Operations Menu"
                sections={supervisorSections}
            />
        </>
    );
}
