import { Link, usePage } from '@inertiajs/react';
import {
    FileCheck,
    History,
    LayoutGrid,
    PhilippinePeso,
    Store,
    Wrench,
} from 'lucide-react';

import billing from '@/routes/vendor/billing';
import PaymentHistory from '@/routes/vendor/payment-history';
import rentalApplication from '@/routes/vendor/rental-application';
import type { SharedData } from '@/types';

export default function VendorMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;
    const vendorApprovalStatus = auth?.user?.vendor?.approval_status;
    const isApproved =
        !vendorApprovalStatus || vendorApprovalStatus === 'approved';
    const navigationBadges = page.props?.navigationBadges || {};

    // Only render for vendor role
    if (role !== 'vendor') {
        return null;
    }

    const currentUrl = page.url || '';

    // Maintenance ticket badge count
    const ticketBadgeCount = navigationBadges['maintenanceTickets'] || 0;

    // 6 Vendor Tabs mirroring the Sidebar items:
    // 1. Dashboard -> /vendor/dashboard
    // 2. My Stall -> /vendor/mystall
    // 3. Rental Application -> /vendor/rental-application
    // 4. Bills & Payments -> /vendor/billing
    // 5. Payment History -> /vendor/payment-history
    // 6. Maintenance -> /vendor/maintenance-tickets
    const navTabs = [
        {
            label: 'Dashboard',
            fullLabel: 'Dashboard',
            href: '/vendor/dashboard',
            icon: LayoutGrid,
            active:
                currentUrl === '/vendor/dashboard' ||
                currentUrl.startsWith('/vendor/dashboard?'),
        },
        {
            label: 'My Stall',
            fullLabel: 'My Stall',
            href: '/vendor/mystall',
            icon: Store,
            active:
                currentUrl.startsWith('/vendor/mystall') ||
                currentUrl.startsWith('/vendor/vendorqrcode'),
        },
        {
            label: 'Rental App',
            fullLabel: 'Rental Application',
            href: rentalApplication.index().url,
            icon: FileCheck,
            active: currentUrl.startsWith('/vendor/rental-application'),
        },
        {
            label: 'Billing',
            fullLabel: 'Bills & Payments',
            href: billing.dashboard().url,
            icon: PhilippinePeso,
            active: currentUrl.startsWith('/vendor/billing'),
        },
        {
            label: 'History',
            fullLabel: 'Payment History',
            href: PaymentHistory.index().url,
            icon: History,
            active: currentUrl.startsWith('/vendor/payment-history'),
        },
        {
            label: 'Tickets',
            fullLabel: 'Maintenance Tickets',
            href: '/vendor/maintenance-tickets',
            icon: Wrench,
            badge: ticketBadgeCount,
            badgeVariant: 'warning' as const,
            active: currentUrl.startsWith('/vendor/maintenance-tickets'),
        },
    ];

    const visibleTabs = isApproved ? navTabs : navTabs.slice(0, 2);

    return (
        <nav
            aria-label="Vendor Mobile Navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.3)] pointer-events-auto"
        >
            <div
                className={`grid ${
                    visibleTabs.length === 6 ? 'grid-cols-6' : 'grid-cols-2'
                } h-14 max-w-lg mx-auto px-1 items-center`}
            >
                {visibleTabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <Link
                            key={tab.label}
                            href={tab.href}
                            title={tab.fullLabel}
                            prefetch="hover"
                            cacheFor="30s"
                            className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-0 py-1 transition-all select-none group cursor-pointer ${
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
                                    className={`size-4.5 sm:size-5 transition-transform duration-200 ${
                                        tab.active
                                            ? 'scale-105 stroke-[2.25]'
                                            : 'stroke-[1.75]'
                                    }`}
                                />
                                {tab.badge && tab.badge > 0 ? (
                                    <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center bg-amber-500 text-white shadow-xs">
                                        {tab.badge > 9 ? '9+' : tab.badge}
                                    </span>
                                ) : null}
                            </div>
                            <span className="text-[9.5px] sm:text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5 px-0.5 text-center">
                                {tab.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
