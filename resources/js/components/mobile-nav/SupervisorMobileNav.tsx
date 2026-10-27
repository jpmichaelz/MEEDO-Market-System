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
import { useMemo, useState } from 'react';

import type {
    ActionSheetSection} from '@/components/mobile-nav/MobileActionSheet';
import {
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

    const pendingApps = Number(navigationBadges['rentalApplications'] || 0);
    const pendingTickets = Number(navigationBadges['maintenanceTickets'] || 0);
    const pendingVendors = Number(navigationBadges['manageVendors'] || 0);
    const pendingTerminations = Number(navigationBadges['contractTerminations'] || 0);
    const pendingPayments = Number(navigationBadges['paymentTransactions'] || 0);

    // Secondary categories organized for Market Supervisor
    const supervisorSections: ActionSheetSection[] = useMemo(
        () => [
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
        ],
        [pendingTickets, pendingTerminations, pendingPayments],
    );

    const totalMenuBadges =
        pendingTickets + pendingTerminations + pendingPayments;

    // 4 High-Frequency Field Tabs + 1 "More" Menu:
    // 1. Overview -> /market-supervisor/dashboard
    // 2. Stall Map -> /market-supervisor/stall-mapping (Immediate 1-tap floor plan access)
    // 3. Applications -> /market-supervisor/rental-applications (Urgent approval queue)
    // 4. Vendors -> /market-supervisor/manage-vendors (Vendor roster & walk-ins)
    // 5. Menu -> Slide-up Action Sheet containing Maintenance Tickets, Tenancy, Finance, Reports, and System tools
    const navTabs = [
        {
            type: 'link' as const,
            label: 'Overview',
            fullLabel: 'Overview Dashboard',
            href: marketSupervisorRoutes.dashboard().url,
            icon: LayoutGrid,
            active:
                currentUrl === marketSupervisorRoutes.dashboard().url ||
                currentUrl.startsWith('/market-supervisor/dashboard?'),
        },
        {
            type: 'link' as const,
            label: 'Map',
            fullLabel: 'Stall Mapping',
            href: '/market-supervisor/stall-mapping',
            icon: Map,
            active: currentUrl.startsWith('/market-supervisor/stall-mapping'),
        },
        {
            type: 'link' as const,
            label: 'Apps',
            fullLabel: 'Rental Applications',
            href: '/market-supervisor/rental-applications',
            icon: FileCheck,
            badge: pendingApps,
            badgeVariant: 'urgent' as const,
            active: currentUrl.startsWith(
                '/market-supervisor/rental-applications',
            ),
        },
        {
            type: 'link' as const,
            label: 'Vendors',
            fullLabel: 'Manage Vendors',
            href: marketSupervisorRoutes.manageVendors.index().url,
            icon: Users,
            badge: pendingVendors,
            badgeVariant: 'warning' as const,
            active: currentUrl.startsWith('/market-supervisor/manage-vendors'),
        },
        {
            type: 'menu' as const,
            label: 'More',
            fullLabel: 'Supervisor Operations & Account',
            icon: Menu,
            badge: totalMenuBadges,
            badgeVariant: 'urgent' as const,
            active: sheetOpen,
        },
    ];

    return (
        <>
            {/* Floating Island Dock (Modern App Navigation with Safe-Area clearance) */}
            <nav
                aria-label="Market Supervisor Mobile Navigation"
                className="md:hidden fixed bottom-[calc(0.85rem+env(safe-area-inset-bottom,0px))] inset-x-3 sm:inset-x-6 max-w-md mx-auto z-40 pointer-events-none transition-all duration-300"
            >
                <div className="pointer-events-auto grid grid-cols-5 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.65)] ring-1 ring-black/5 dark:ring-white/10 items-stretch gap-1">
                    {navTabs.map((tab) => {
                        const Icon = tab.icon;

                        if (tab.type === 'menu') {
                            return (
                                <button
                                    key={tab.label}
                                    type="button"
                                    onClick={() => setSheetOpen(true)}
                                    title={tab.fullLabel}
                                    className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-all select-none group cursor-pointer focus:outline-none ${
                                        tab.active || sheetOpen
                                            ? 'bg-gradient-to-r from-blue-50/90 to-indigo-50/50 dark:from-blue-950/50 dark:to-indigo-950/30 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-800/60 shadow-2xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border border-transparent active:scale-95'
                                    }`}
                                >
                                    <div className="relative">
                                        <Icon
                                            className={`size-5 sm:size-5.5 transition-transform duration-200 ${
                                                tab.active || sheetOpen
                                                    ? 'scale-105 stroke-[2.35] text-blue-600 dark:text-blue-400'
                                                    : 'stroke-[2.1] text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                                            }`}
                                        />
                                        {tab.badge && tab.badge > 0 ? (
                                            <span
                                                className={`absolute -top-1.5 -right-2.5 min-w-[15px] h-3.5 px-1 rounded-full text-[8.5px] font-black flex items-center justify-center ${
                                                    tab.active || sheetOpen
                                                        ? 'bg-blue-600 text-white shadow-xs'
                                                        : tab.badgeVariant ===
                                                            'urgent'
                                                          ? 'bg-rose-500 text-white ring-1 ring-white dark:ring-slate-900 shadow-xs'
                                                          : 'bg-amber-500 text-white ring-1 ring-white dark:ring-slate-900 shadow-xs'
                                                }`}
                                            >
                                                {tab.badge > 9
                                                    ? '9+'
                                                    : tab.badge}
                                            </span>
                                        ) : null}
                                    </div>
                                    <span
                                        className={`text-[10px] sm:text-[10.5px] tracking-tight truncate max-w-full leading-none mt-1 text-center ${
                                            tab.active || sheetOpen
                                                ? 'font-bold text-blue-600 dark:text-blue-400'
                                                : 'font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                                        }`}
                                    >
                                        {tab.label}
                                    </span>
                                </button>
                            );
                        }

                        return (
                            <Link
                                key={tab.label}
                                href={tab.href}
                                title={tab.fullLabel}
                                prefetch="hover"
                                cacheFor="30s"
                                className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-all select-none group cursor-pointer ${
                                    tab.active
                                        ? 'bg-gradient-to-r from-blue-50/90 to-indigo-50/50 dark:from-blue-950/50 dark:to-indigo-950/30 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-800/60 shadow-2xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border border-transparent active:scale-95'
                                }`}
                            >
                                <div className="relative">
                                    <Icon
                                        className={`size-5 sm:size-5.5 transition-transform duration-200 ${
                                            tab.active
                                                ? 'scale-105 stroke-[2.35] text-blue-600 dark:text-blue-400'
                                                : 'stroke-[2.1] text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                                        }`}
                                    />
                                    {tab.badge && tab.badge > 0 ? (
                                        <span
                                            className={`absolute -top-1.5 -right-2.5 min-w-[15px] h-3.5 px-1 rounded-full text-[8.5px] font-black flex items-center justify-center ${
                                                tab.active
                                                    ? 'bg-blue-600 text-white shadow-xs'
                                                    : tab.badgeVariant ===
                                                        'urgent'
                                                      ? 'bg-rose-500 text-white ring-1 ring-white dark:ring-slate-900 shadow-xs'
                                                      : 'bg-amber-500 text-white ring-1 ring-white dark:ring-slate-900 shadow-xs'
                                            }`}
                                        >
                                            {tab.badge > 9 ? '9+' : tab.badge}
                                        </span>
                                    ) : null}
                                </div>
                                <span
                                    className={`text-[10px] sm:text-[10.5px] tracking-tight truncate max-w-full leading-none mt-1 text-center ${
                                        tab.active
                                            ? 'font-bold text-blue-600 dark:text-blue-400'
                                            : 'font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                                    }`}
                                >
                                    {tab.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Slide-Up Action Sheet with Categorized Management Tools */}
            <MobileActionSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                title="Supervisor Operations & Account"
                sections={supervisorSections}
            />
        </>
    );
}

