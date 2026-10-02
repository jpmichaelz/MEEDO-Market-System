import { Link, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    ChevronUp,
    CircleHelp,
    FileCheck,
    History,
    LayoutGrid,
    Menu,
    PhilippinePeso,
    Receipt,
    Sparkles,
    Store,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import {
    ActionSheetSection,
    MobileActionSheet,
} from '@/components/mobile-nav/MobileActionSheet';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);

    // Only render for vendor role
    if (role !== 'vendor') {
        return null;
    }

    const currentUrl = page.url || '';

    // Maintenance ticket badge count
    const ticketBadgeCount = navigationBadges['maintenanceTickets'] || 0;

    const isPaymentsActive =
        currentUrl.startsWith('/vendor/billing') ||
        currentUrl.startsWith('/vendor/payment-history');

    // Categorized sections for Vendor More / Menu Action Sheet
    const vendorSections: ActionSheetSection[] = useMemo(
        () => [
            {
                title: 'Stall & Maintenance',
                items: [
                    {
                        label: 'Maintenance & Reports',
                        href: '/vendor/maintenance-tickets',
                        icon: Wrench,
                        badgeCount: ticketBadgeCount,
                        badgeVariant: 'warning',
                        description: 'Report stall issues, repairs & track status',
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
                        description: 'Stallholder guides, policies & FAQs',
                    },
                ],
            },
        ],
        [ticketBadgeCount],
    );

    type NavTabItem =
        | {
              type: 'link';
              label: string;
              fullLabel: string;
              href: string;
              icon: typeof LayoutGrid;
              active: boolean;
              badge?: number;
              badgeVariant?: 'warning' | 'urgent';
          }
        | {
              type: 'dropdown';
              label: string;
              fullLabel: string;
              icon: typeof PhilippinePeso;
              active: boolean;
              badge?: number;
              badgeVariant?: 'warning' | 'urgent';
          }
        | {
              type: 'menu';
              label: string;
              fullLabel: string;
              icon: typeof Menu;
              active: boolean;
              badge?: number;
              badgeVariant?: 'warning' | 'urgent';
          };

    // 5 Vendor Tabs:
    // 1. Dashboard -> /vendor/dashboard
    // 2. My Stall -> /vendor/mystall
    // 3. Rental App -> /vendor/rental-application
    // 4. Payments -> Dropdown Menu (Bills & Invoices, Payment History)
    // 5. Menu -> Mobile Action Sheet (Maintenance Tickets, Help, Profile, Dark Mode, Logout)
    const navTabs: NavTabItem[] = [
        {
            type: 'link',
            label: 'Dashboard',
            fullLabel: 'Dashboard',
            href: '/vendor/dashboard',
            icon: LayoutGrid,
            active:
                currentUrl === '/vendor/dashboard' ||
                currentUrl.startsWith('/vendor/dashboard?'),
        },
        {
            type: 'link',
            label: 'My Stall',
            fullLabel: 'My Stall',
            href: '/vendor/mystall',
            icon: Store,
            active:
                currentUrl.startsWith('/vendor/mystall') ||
                currentUrl.startsWith('/vendor/vendorqrcode'),
        },
        {
            type: 'link',
            label: 'Rental App',
            fullLabel: 'Rental Application',
            href: rentalApplication.index().url,
            icon: FileCheck,
            active: currentUrl.startsWith('/vendor/rental-application'),
        },
        {
            type: 'dropdown',
            label: 'Payments',
            fullLabel: 'Billing & History',
            icon: PhilippinePeso,
            active: isPaymentsActive,
        },
        {
            type: 'menu',
            label: 'Menu',
            fullLabel: 'Vendor Operations & Account',
            icon: Menu,
            badge: ticketBadgeCount,
            badgeVariant: 'warning',
            active: sheetOpen,
        },
    ];

    const visibleTabs = isApproved ? navTabs : navTabs.slice(0, 2);

    return (
        <>
            <nav
                aria-label="Vendor Mobile Navigation"
                className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-slate-950 border-t border-slate-200/90 dark:border-slate-800/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-8px_25px_rgba(0,0,0,0.06)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pointer-events-auto transition-colors duration-200"
            >
                <div
                    className={`grid ${
                        visibleTabs.length === 5 ? 'grid-cols-5' : 'grid-cols-2'
                    } h-14 max-w-md mx-auto px-1 items-stretch`}
                >
                    {visibleTabs.map((tab) => {
                        const Icon = tab.icon;

                        if (tab.type === 'dropdown') {
                            return (
                                <DropdownMenu
                                    key={tab.label}
                                    open={isDropdownOpen}
                                    onOpenChange={setIsDropdownOpen}
                                >
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            title={tab.fullLabel}
                                            className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-0 py-1 transition-all select-none group cursor-pointer focus:outline-none ${
                                                tab.active || isDropdownOpen
                                                    ? 'text-blue-600 dark:text-blue-400 font-bold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                                            }`}
                                        >
                                            {tab.active && (
                                                <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                                            )}

                                            <div
                                                className={`relative p-1 rounded-xl transition-all duration-200 ${
                                                    tab.active || isDropdownOpen
                                                        ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                                        : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50'
                                                }`}
                                            >
                                                <Icon
                                                    className={`size-4.5 sm:size-5 transition-transform duration-200 ${
                                                        tab.active ||
                                                        isDropdownOpen
                                                            ? 'scale-105 stroke-[2.25]'
                                                            : 'stroke-[1.75]'
                                                    }`}
                                                />
                                            </div>
                                            <span className="text-[9.5px] sm:text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5 px-0.5 text-center flex items-center gap-0.5">
                                                {tab.label}
                                                <ChevronUp
                                                    className={`size-2.5 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                                                />
                                            </span>
                                        </button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        side="top"
                                        align="center"
                                        sideOffset={12}
                                        className="w-64 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_16px_36px_-6px_rgba(0,0,0,0.18)] dark:shadow-[0_20px_40px_-6px_rgba(0,0,0,0.65)] space-y-1.5 animate-in fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 duration-150 z-50 ring-1 ring-black/5 dark:ring-white/10"
                                    >
                                        {/* Top Micro-Header */}
                                        <div className="px-2 pt-1 pb-1.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
                                            <div className="flex items-center gap-1.5">
                                                <Sparkles className="size-3 text-blue-500" />
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                    Billing & Records
                                                </span>
                                            </div>
                                            <span className="text-[9.5px] font-medium text-slate-400 dark:text-slate-500">
                                                Select view
                                            </span>
                                        </div>

                                        {/* Option 1: Bills & Payments */}
                                        <DropdownMenuItem
                                            asChild
                                            className="p-0 focus:bg-transparent cursor-pointer"
                                        >
                                            <Link
                                                href={billing.dashboard().url}
                                                className={`w-full group flex items-center justify-between p-2.5 rounded-xl border transition-all duration-150 ${
                                                    currentUrl.startsWith(
                                                        '/vendor/billing',
                                                    )
                                                        ? 'bg-blue-50/90 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 shadow-xs'
                                                        : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 hover:border-blue-200 dark:hover:border-blue-800/60 text-slate-800 dark:text-slate-100'
                                                } active:scale-[0.98]`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div
                                                        className={`size-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                                                            currentUrl.startsWith(
                                                                '/vendor/billing',
                                                            )
                                                                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xs shadow-blue-500/40'
                                                                : 'bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/20'
                                                        }`}
                                                    >
                                                        <Receipt className="size-4.5" />
                                                    </div>
                                                    <div className="flex flex-col min-w-0 text-left">
                                                        <span className="text-xs font-bold leading-tight truncate">
                                                            Bills & Invoices
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate mt-0.5">
                                                            Active rent, dues &
                                                            pay
                                                        </span>
                                                    </div>
                                                </div>
                                                <ChevronRight
                                                    className={`size-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                                                        currentUrl.startsWith(
                                                            '/vendor/billing',
                                                        )
                                                            ? 'text-blue-600 dark:text-blue-400'
                                                            : 'text-slate-300 dark:text-slate-600 group-hover:text-blue-500'
                                                    }`}
                                                />
                                            </Link>
                                        </DropdownMenuItem>

                                        {/* Option 2: Payment History */}
                                        <DropdownMenuItem
                                            asChild
                                            className="p-0 focus:bg-transparent cursor-pointer"
                                        >
                                            <Link
                                                href={
                                                    PaymentHistory.index().url
                                                }
                                                className={`w-full group flex items-center justify-between p-2.5 rounded-xl border transition-all duration-150 ${
                                                    currentUrl.startsWith(
                                                        '/vendor/payment-history',
                                                    )
                                                        ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300 shadow-xs'
                                                        : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/60 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 hover:border-emerald-200 dark:hover:border-emerald-800/60 text-slate-800 dark:text-slate-100'
                                                } active:scale-[0.98]`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div
                                                        className={`size-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                                                            currentUrl.startsWith(
                                                                '/vendor/payment-history',
                                                            )
                                                                ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-xs shadow-emerald-500/40'
                                                                : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20'
                                                        }`}
                                                    >
                                                        <History className="size-4.5" />
                                                    </div>
                                                    <div className="flex flex-col min-w-0 text-left">
                                                        <span className="text-xs font-bold leading-tight truncate">
                                                            Payment History
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate mt-0.5">
                                                            Official receipts &
                                                            ledger
                                                        </span>
                                                    </div>
                                                </div>
                                                <ChevronRight
                                                    className={`size-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                                                        currentUrl.startsWith(
                                                            '/vendor/payment-history',
                                                        )
                                                            ? 'text-emerald-600 dark:text-emerald-400'
                                                            : 'text-slate-300 dark:text-slate-600 group-hover:text-emerald-500'
                                                    }`}
                                                />
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            );
                        }

                        if (tab.type === 'menu') {
                            return (
                                <button
                                    key={tab.label}
                                    type="button"
                                    onClick={() => setSheetOpen(true)}
                                    title={tab.fullLabel}
                                    className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-0 py-1 transition-colors select-none group cursor-pointer focus:outline-none ${
                                        tab.active || sheetOpen
                                            ? 'text-blue-600 dark:text-blue-400 font-bold'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                                    }`}
                                >
                                    {(tab.active || sheetOpen) && (
                                        <span className="absolute top-0 w-6 h-0.75 rounded-full bg-blue-600 dark:bg-blue-400 shadow-xs shadow-blue-500/50 transition-all duration-300" />
                                    )}

                                    <div
                                        className={`relative p-1 rounded-xl transition-all duration-200 ${
                                            tab.active || sheetOpen
                                                ? 'bg-blue-50/90 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/25 shadow-xs'
                                                : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800/50'
                                        }`}
                                    >
                                        <Icon
                                            className={`size-4.5 sm:size-5 transition-transform duration-200 ${
                                                tab.active || sheetOpen
                                                    ? 'scale-105 stroke-[2.25]'
                                                    : 'stroke-[1.75]'
                                            }`}
                                        />
                                        {tab.badge && tab.badge > 0 ? (
                                            <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center bg-amber-500 text-white ring-2 ring-white dark:ring-slate-950 shadow-xs">
                                                {tab.badge > 9
                                                    ? '9+'
                                                    : tab.badge}
                                            </span>
                                        ) : null}
                                    </div>
                                    <span className="text-[9.5px] sm:text-[10px] tracking-tight truncate max-w-full leading-none mt-0.5 px-0.5 text-center">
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
                                className={`relative flex flex-col items-center justify-center min-h-[44px] min-w-0 py-1 transition-colors select-none group cursor-pointer ${
                                    tab.active
                                        ? 'text-blue-600 dark:text-blue-400 font-bold'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 active:scale-95'
                                }`}
                            >
                                {/* Subtle Top Active Indicator Pill */}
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
                                        className={`size-4.5 sm:size-5 transition-transform duration-200 ${
                                            tab.active
                                                ? 'scale-105 stroke-[2.25]'
                                                : 'stroke-[1.75]'
                                        }`}
                                    />
                                    {tab.badge && tab.badge > 0 ? (
                                        <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center bg-amber-500 text-white ring-2 ring-white dark:ring-slate-950 shadow-xs">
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

            {/* Slide-Up Action Sheet for Vendor Menu & Account */}
            <MobileActionSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                title="Vendor Operations & Account"
                sections={vendorSections}
            />
        </>
    );
}
