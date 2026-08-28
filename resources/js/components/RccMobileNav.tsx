import { Link, usePage } from '@inertiajs/react';
import {
    History,
    LayoutGrid,
    QrCode,
    Receipt,
} from 'lucide-react';
import React from 'react';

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

    // The 4 Primary RCC Navigation Items:
    // 1. Dashboard -> /rcc/dashboard
    // 2. Transactions -> /rcc/payment-transaction (list of payments/stalls)
    // 3. Scan QR -> /rcc/payment-transaction/scan-qr (field collection camera)
    // 4. History -> /rcc/payments-history (vendor payment records & ledgers)
    const navItems = [
        {
            label: 'Dashboard',
            href: '/rcc/dashboard',
            icon: LayoutGrid,
            active:
                currentUrl === '/rcc/dashboard' ||
                currentUrl.startsWith('/rcc/dashboard?'),
        },
        {
            label: 'Transactions',
            href: '/rcc/payment-transaction',
            icon: Receipt,
            active:
                currentUrl === '/rcc/payment-transaction' ||
                (currentUrl.startsWith('/rcc/payment-transaction') &&
                    !currentUrl.startsWith('/rcc/payment-transaction/scan-qr')),
        },
        {
            label: 'Scan QR',
            href: '/rcc/payment-transaction/scan-qr',
            icon: QrCode,
            isCenter: true,
            active: currentUrl.startsWith('/rcc/payment-transaction/scan-qr'),
        },
        {
            label: 'History',
            href: '/rcc/payments-history',
            icon: History,
            active: currentUrl.startsWith('/rcc/payments-history'),
        },
    ];

    return (
        <nav
            aria-label="RCC Mobile Bottom Navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pointer-events-auto"
        >
            <div className="grid grid-cols-4 h-16 max-w-md mx-auto px-1">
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
                                    item.isCenter
                                        ? item.active
                                            ? 'bg-emerald-600 text-white shadow-md'
                                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                        : item.active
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
                            <span className="text-[10px] tracking-tight truncate max-w-full font-medium">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
