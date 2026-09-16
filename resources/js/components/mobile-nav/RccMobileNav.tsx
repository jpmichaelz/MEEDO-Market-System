import { Link, usePage } from '@inertiajs/react';
import {
    History,
    LayoutGrid,
    QrCode,
    Receipt,
    User,
} from 'lucide-react';
import React, { useState } from 'react';

import { MobileActionSheet } from '@/components/mobile-nav/MobileActionSheet';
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

    // 5 Primary RCC Mobile Tabs with Center Action:
    // 1. Dashboard -> /rcc/dashboard
    // 2. Queue / Stalls -> /rcc/payment-transaction
    // 3. Scan QR (Elevated Center Button) -> /rcc/payment-transaction/scan-qr
    // 4. Ledgers -> /rcc/payments-history
    // 5. Account -> Slide-up Action Sheet
    const isScanActive = currentUrl.startsWith('/rcc/payment-transaction/scan-qr');

    return (
        <>
            <nav
                aria-label="RCC Mobile Navigation"
                className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-950 border-t border-slate-200/90 dark:border-slate-800/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-8px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pointer-events-auto transition-colors duration-200"
            >
                <div className="grid grid-cols-5 h-14 max-w-md mx-auto px-1 items-stretch">
                    {/* Tab 1: Dashboard */}
                    <Link
                        href="/rcc/dashboard"
                        prefetch="hover"
                        className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 select-none transition-all cursor-pointer ${
                            currentUrl === '/rcc/dashboard' || currentUrl.startsWith('/rcc/dashboard?')
                                ? 'text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                        }`}
                    >
                        {(currentUrl === '/rcc/dashboard' || currentUrl.startsWith('/rcc/dashboard?')) && (
                            <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                        )}
                        <div
                            className={`p-1 rounded-xl transition-all duration-200 ${
                                currentUrl === '/rcc/dashboard' || currentUrl.startsWith('/rcc/dashboard?')
                                    ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                    : ''
                            }`}
                        >
                            <LayoutGrid
                                className={`size-5 transition-transform duration-200 ${
                                    currentUrl === '/rcc/dashboard' ? 'scale-105 stroke-[2.25]' : 'stroke-[1.75]'
                                }`}
                            />
                        </div>
                        <span className="text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5">
                            Overview
                        </span>
                    </Link>

                    {/* Tab 2: Stalls Queue */}
                    <Link
                        href="/rcc/payment-transaction"
                        prefetch="hover"
                        className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 select-none transition-all cursor-pointer ${
                            currentUrl.startsWith('/rcc/payment-transaction') && !isScanActive
                                ? 'text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                        }`}
                    >
                        {currentUrl.startsWith('/rcc/payment-transaction') && !isScanActive && (
                            <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                        )}
                        <div
                            className={`p-1 rounded-xl transition-all duration-200 ${
                                currentUrl.startsWith('/rcc/payment-transaction') && !isScanActive
                                    ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                    : ''
                            }`}
                        >
                            <Receipt
                                className={`size-5 transition-transform duration-200 ${
                                    currentUrl.startsWith('/rcc/payment-transaction') && !isScanActive
                                        ? 'scale-105 stroke-[2.25]'
                                        : 'stroke-[1.75]'
                                }`}
                            />
                        </div>
                        <span className="text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5">
                            Stalls
                        </span>
                    </Link>

                    {/* Tab 3: Center Elevated Scan QR Button */}
                    <div className="flex flex-col items-center justify-center relative -translate-y-3 z-10">
                        <Link
                            href="/rcc/payment-transaction/scan-qr"
                            prefetch="hover"
                            aria-label="Scan QR Code"
                            className={`size-12.5 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-200 active:scale-90 ring-4 ring-white dark:ring-slate-950 border border-emerald-400/30 cursor-pointer ${
                                isScanActive
                                    ? 'bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 text-white shadow-[0_6px_25px_rgba(16,185,129,0.5)] ring-emerald-400'
                                    : 'bg-gradient-to-tr from-emerald-500 via-teal-600 to-emerald-600 text-white shadow-[0_6px_20px_rgba(16,185,129,0.35)] hover:scale-105'
                            }`}
                        >
                            <QrCode className="size-6 stroke-[2.25]" />
                        </Link>
                        <span
                            className={`text-[10px] tracking-tight font-bold mt-1 ${
                                isScanActive
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            Scan
                        </span>
                    </div>

                    {/* Tab 4: History / Ledgers */}
                    <Link
                        href="/rcc/payments-history"
                        prefetch="hover"
                        className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 select-none transition-all cursor-pointer ${
                            currentUrl.startsWith('/rcc/payments-history')
                                ? 'text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                        }`}
                    >
                        {currentUrl.startsWith('/rcc/payments-history') && (
                            <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                        )}
                        <div
                            className={`p-1 rounded-xl transition-all duration-200 ${
                                currentUrl.startsWith('/rcc/payments-history')
                                    ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                    : ''
                            }`}
                        >
                            <History
                                className={`size-5 transition-transform duration-200 ${
                                    currentUrl.startsWith('/rcc/payments-history')
                                        ? 'scale-105 stroke-[2.25]'
                                        : 'stroke-[1.75]'
                                }`}
                            />
                        </div>
                        <span className="text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5">
                            Ledgers
                        </span>
                    </Link>

                    {/* Tab 5: Account & Support Sheet */}
                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        aria-label="Open RCC Menu"
                        className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-[44px] py-1 select-none transition-all cursor-pointer ${
                            sheetOpen
                                ? 'text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                        }`}
                    >
                        {sheetOpen && (
                            <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                        )}
                        <div
                            className={`p-1 rounded-xl transition-all duration-200 ${
                                sheetOpen
                                    ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                    : ''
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
                title="Collector Menu & Account"
            />
        </>
    );
}
