import { Link, usePage } from '@inertiajs/react';
import {
    FileClock,
    LayoutGrid,
    PhilippinePeso,
    QrCode,
    Receipt,
} from 'lucide-react';

import type { SharedData } from '@/types';

export default function RccMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;

    // Only render for revenue_clerk_collector role
    if (role !== 'revenue_clerk_collector') {
        return null;
    }

    const currentUrl = page.url || '';
    const navigationBadges = page.props?.navigationBadges || {};
    const pendingDeposits =
        typeof navigationBadges['pendingDeposits'] === 'number'
            ? navigationBadges['pendingDeposits']
            : Number(navigationBadges['pendingDeposits'] || 0);
    const paymentTransactions =
        typeof navigationBadges['paymentTransactions'] === 'number'
            ? navigationBadges['paymentTransactions']
            : Number(navigationBadges['paymentTransactions'] || 0);
    const paymentTransactionsVariant =
        (navigationBadges['paymentTransactionsVariant'] as
            | 'urgent'
            | 'warning'
            | 'default') || 'urgent';

    const isScanActive = currentUrl.startsWith(
        '/rcc/payment-transaction/scan-qr',
    );

    // 5 Dedicated RCC Collector Operational Tabs:
    // 1. Home -> /rcc/dashboard (Dashboard metrics & collections today)
    // 2. Record -> /rcc/record-payment (Vendor search & record payment modal)
    // 3. Scan -> /rcc/payment-transaction/scan-qr (Hero center camera QR scan)
    // 4. Receipts -> /rcc/payment-transaction (Issued official receipts & OR numbers)
    // 5. Ledger -> /rcc/payments-history (Vendor accounts, statements & balances)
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
            badge: undefined as number | undefined,
            badgeVariant: 'default' as const,
        },
        {
            type: 'link' as const,
            label: 'Record',
            fullLabel: 'Record Payments',
            href: '/rcc/record-payment',
            icon: PhilippinePeso,
            active: currentUrl.startsWith('/rcc/record-payment'),
            badge: pendingDeposits,
            badgeVariant: 'warning' as const,
        },
        {
            type: 'scan' as const,
            label: 'Scan',
            fullLabel: 'Scan Stall QR Code',
            href: '/rcc/payment-transaction/scan-qr',
            icon: QrCode,
            active: isScanActive,
            badge: undefined as number | undefined,
            badgeVariant: 'default' as const,
        },
        {
            type: 'link' as const,
            label: 'Receipts',
            fullLabel: 'Official Receipts & Transactions',
            href: '/rcc/payment-transaction',
            icon: Receipt,
            active:
                currentUrl.startsWith('/rcc/payment-transaction') &&
                !isScanActive,
            badge: paymentTransactions,
            badgeVariant: paymentTransactionsVariant,
        },
        {
            type: 'link' as const,
            label: 'Ledger',
            fullLabel: 'Payment History & Ledgers',
            href: '/rcc/payments-history',
            icon: FileClock,
            active: currentUrl.startsWith('/rcc/payments-history'),
            badge: undefined as number | undefined,
            badgeVariant: 'default' as const,
        },
    ];

    return (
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
                                            ? 'font-bold text-emerald-600 dark:text-emerald-400'
                                            : 'font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                                    }`}
                                >
                                    {tab.label}
                                </span>
                            </Link>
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
                                            tab.badgeVariant === 'urgent'
                                                ? 'bg-rose-500 text-white ring-1 ring-white dark:ring-slate-900 shadow-xs'
                                                : 'bg-amber-500 text-white ring-1 ring-white dark:ring-slate-900 shadow-xs'
                                        }`}
                                    >
                                        {tab.badge > 99 ? '99+' : tab.badge}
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
    );
}

