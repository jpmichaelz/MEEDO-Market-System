import { Link, usePage } from '@inertiajs/react';
import {
    CircleHelp,
    History,
    LayoutGrid,
    Menu,
    QrCode,
    Receipt,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import {
    ActionSheetSection,
    MobileActionSheet,
} from '@/components/mobile-nav/MobileActionSheet';
import type { SharedData } from '@/types';

export default function RccMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;
    const [sheetOpen, setSheetOpen] = useState(false);

    // Only render for revenue_clerk_collector role
    if (role !== 'revenue_clerk_collector') {
        return null;
    }

    const currentUrl = page.url || '';
    const isScanActive = currentUrl.startsWith(
        '/rcc/payment-transaction/scan-qr',
    );

    // Secondary categories organized for Revenue Clerk Collector
    const rccSections: ActionSheetSection[] = useMemo(
        () => [
            {
                title: 'Collection & Records',
                items: [
                    {
                        label: 'Payment Ledgers & History',
                        href: '/rcc/payments-history',
                        icon: History,
                        description: 'Daily collection receipts & audit trail',
                    },
                ],
            },
            {
                title: 'Support & Help Desk',
                items: [
                    {
                        label: 'Help & Knowledgebase',
                        href: '/help',
                        icon: CircleHelp,
                        description: 'Collector workflows & troubleshooting',
                    },
                ],
            },
        ],
        [],
    );

    // 5 Primary RCC Mobile Tabs:
    // 1. Home -> /rcc/dashboard
    // 2. Pay -> /rcc/payment-transaction
    // 3. Scan (Featured Center Action) -> /rcc/payment-transaction/scan-qr
    // 4. History -> /rcc/payments-history
    // 5. More -> Mobile Action Sheet (Help, Profile, Theme, Logout)
    const navTabs = [
        {
            type: 'link' as const,
            label: 'Home',
            fullLabel: 'Collector Dashboard',
            href: '/rcc/dashboard',
            icon: LayoutGrid,
            active:
                currentUrl === '/rcc/dashboard' ||
                currentUrl.startsWith('/rcc/dashboard?'),
        },
        {
            type: 'link' as const,
            label: 'Pay',
            fullLabel: 'Payments & Collections',
            href: '/rcc/payment-transaction',
            icon: Receipt,
            active:
                currentUrl.startsWith('/rcc/payment-transaction') &&
                !isScanActive,
        },
        {
            type: 'scan' as const,
            label: 'Scan',
            fullLabel: 'Scan Stall QR Code',
            href: '/rcc/payment-transaction/scan-qr',
            icon: QrCode,
            active: isScanActive,
        },
        {
            type: 'link' as const,
            label: 'History',
            fullLabel: 'Payment History & Records',
            href: '/rcc/payments-history',
            icon: History,
            active: currentUrl.startsWith('/rcc/payments-history'),
        },
        {
            type: 'menu' as const,
            label: 'More',
            fullLabel: 'Collector Operations & Account',
            icon: Menu,
            active: sheetOpen,
        },
    ];

    return (
        <>
            {/* Floating Island Dock (Modern App Navigation with Safe-Area clearance) */}
            <nav
                aria-label="RCC Mobile Navigation"
                className="md:hidden fixed bottom-[calc(0.85rem+env(safe-area-inset-bottom,0px))] inset-x-3 sm:inset-x-6 max-w-md mx-auto z-40 pointer-events-none transition-all duration-300"
            >
                <div className="pointer-events-auto grid grid-cols-5 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.65)] ring-1 ring-black/5 dark:ring-white/10 items-stretch gap-1">
                    {navTabs.map((tab) => {
                        const Icon = tab.icon;

                        // Center Scan Button (Big Circular Floating Action Button)
                        if (tab.type === 'scan') {
                            return (
                                <Link
                                    key={tab.label}
                                    href={tab.href}
                                    title={tab.fullLabel}
                                    prefetch="hover"
                                    aria-label="Scan Stall QR Code"
                                    className="relative flex flex-col items-center justify-end min-h-[46px] py-1 px-0.5 select-none group cursor-pointer"
                                >
                                    {/* Big Elevated Circular Button */}
                                    <div
                                        className={`size-13.5 sm:size-14 -mt-6 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 ring-[4.5px] ring-white dark:ring-slate-900 border border-emerald-300/40 ${
                                            tab.active
                                                ? 'bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 text-white shadow-[0_12px_28px_-4px_rgba(16,185,129,0.6)] scale-105'
                                                : 'bg-gradient-to-tr from-emerald-500 via-teal-600 to-emerald-600 text-white shadow-[0_10px_24px_-4px_rgba(16,185,129,0.45)] group-hover:scale-105'
                                        }`}
                                    >
                                        <QrCode className="size-6.5 sm:size-7 stroke-[2.25]" />
                                    </div>
                                    <span
                                        className={`text-[10px] sm:text-[10.5px] tracking-tight truncate max-w-full leading-none mt-1 text-center ${
                                            tab.active
                                                ? 'font-black text-emerald-600 dark:text-emerald-400'
                                                : 'font-semibold text-slate-600 dark:text-slate-400'
                                        }`}
                                    >
                                        {tab.label}
                                    </span>
                                </Link>
                            );
                        }

                        if (tab.type === 'menu') {
                            return (
                                <button
                                    key={tab.label}
                                    type="button"
                                    onClick={() => setSheetOpen(true)}
                                    title={tab.fullLabel}
                                    className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-colors select-none group cursor-pointer focus:outline-none ${
                                        tab.active || sheetOpen
                                            ? 'bg-blue-600 text-white font-black shadow-md shadow-blue-500/30'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 active:scale-95'
                                    }`}
                                >
                                    <div className="relative">
                                        <Icon
                                            className={`size-5 sm:size-5.5 transition-transform duration-200 ${
                                                tab.active || sheetOpen
                                                    ? 'scale-105 stroke-[2.35]'
                                                    : 'stroke-[2.1]'
                                            }`}
                                        />
                                    </div>
                                    <span
                                        className={`text-[10px] sm:text-[10.5px] tracking-tight truncate max-w-full leading-none mt-1 text-center ${
                                            tab.active || sheetOpen
                                                ? 'font-black text-white'
                                                : 'font-semibold'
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
                                className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-colors select-none group cursor-pointer ${
                                    tab.active
                                        ? 'bg-blue-600 text-white font-black shadow-md shadow-blue-500/30'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 active:scale-95'
                                }`}
                            >
                                <div className="relative">
                                    <Icon
                                        className={`size-5 sm:size-5.5 transition-transform duration-200 ${
                                            tab.active
                                                ? 'scale-105 stroke-[2.35]'
                                                : 'stroke-[2.1]'
                                        }`}
                                    />
                                </div>
                                <span
                                    className={`text-[10px] sm:text-[10.5px] tracking-tight truncate max-w-full leading-none mt-1 text-center ${
                                        tab.active
                                            ? 'font-black text-white'
                                            : 'font-semibold'
                                    }`}
                                >
                                    {tab.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </nav>

            {/* Slide-Up Action Sheet */}
            <MobileActionSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                title="Collector Operations & Account"
                sections={rccSections}
            />
        </>
    );
}

