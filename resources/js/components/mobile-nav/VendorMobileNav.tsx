import { Link, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    ChevronUp,
    CircleHelp,
    FileCheck,
    FileText,
    History,
    LayoutGrid,
    Menu,
    Receipt,
    Store,
    Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import type {
    ActionSheetSection} from '@/components/mobile-nav/MobileActionSheet';
import {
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
                title: 'Stall Repairs & Problems',
                items: [
                    {
                        label: 'Stall Repairs & Problem Reports',
                        href: '/vendor/maintenance-tickets',
                        icon: Wrench,
                        badgeCount: ticketBadgeCount,
                        badgeVariant: 'warning',
                        description: 'Report stall damage or repair requests & track status',
                    },
                ],
            },
            {
                title: 'Documents & Records',
                items: [
                    {
                        label: 'My Documents',
                        href: '/vendor/documents',
                        icon: FileText,
                        description: 'View your submitted LOI and compliance files',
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
              icon: typeof Receipt;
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
    // 1. Home -> /vendor/dashboard
    // 2. Stall -> /vendor/mystall
    // 3. Rent -> /vendor/rental-application
    // 4. Bills -> Dropdown Menu (Bills & Invoices, Payment History)
    // 5. More -> Mobile Action Sheet (Maintenance Tickets, Help, Profile, Dark Mode, Logout)
    const navTabs: NavTabItem[] = [
        {
            type: 'link',
            label: 'Home',
            fullLabel: 'Dashboard',
            href: '/vendor/dashboard',
            icon: LayoutGrid,
            active:
                currentUrl === '/vendor/dashboard' ||
                currentUrl.startsWith('/vendor/dashboard?'),
        },
        {
            type: 'link',
            label: 'Stall',
            fullLabel: 'My Stall',
            href: '/vendor/mystall',
            icon: Store,
            active:
                currentUrl.startsWith('/vendor/mystall') ||
                currentUrl.startsWith('/vendor/vendorqrcode'),
        },
        {
            type: 'link',
            label: 'Rent',
            fullLabel: 'Rental Application',
            href: rentalApplication.index().url,
            icon: FileCheck,
            active: currentUrl.startsWith('/vendor/rental-application'),
        },
        {
            type: 'dropdown',
            label: 'Bills',
            fullLabel: 'Billing & History',
            icon: Receipt,
            active: isPaymentsActive,
        },
        {
            type: 'menu',
            label: 'More',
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
            {/* Floating Island Dock (Option 1: Modern App Navigation with Safe-Area clearance) */}
            <nav
                aria-label="Vendor Mobile Navigation"
                className="md:hidden fixed bottom-[calc(0.85rem+env(safe-area-inset-bottom,0px))] inset-x-3 sm:inset-x-6 max-w-md mx-auto z-40 pointer-events-none transition-all duration-300"
            >
                <div
                    className={`pointer-events-auto grid ${
                        visibleTabs.length === 5 ? 'grid-cols-5' : 'grid-cols-2'
                    } p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800/90 shadow-[0_12px_36px_-6px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_40px_-6px_rgba(0,0,0,0.65)] ring-1 ring-black/5 dark:ring-white/10 items-stretch gap-1`}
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
                                            className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-all select-none group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 active:scale-95 ${
                                                tab.active
                                                    ? 'bg-gradient-to-r from-blue-50/90 to-indigo-50/50 dark:from-blue-950/50 dark:to-indigo-950/30 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-800/60 shadow-2xs'
                                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border border-transparent'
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
                                            </div>
                                            <div className="relative flex items-center justify-center w-full mt-1">
                                                <span
                                                    className={`text-[10px] sm:text-[10.5px] tracking-tight leading-none text-center ${
                                                        tab.active
                                                            ? 'font-bold text-blue-600 dark:text-blue-400'
                                                            : 'font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                                                    }`}
                                                >
                                                    {tab.label}
                                                </span>
                                                <ChevronUp
                                                    className={`size-2.5 absolute -right-2.5 top-1/2 -translate-y-1/2 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                                                />
                                            </div>
                                        </button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        side="top"
                                        align="center"
                                        sideOffset={12}
                                        className="w-72 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-1.5 animate-in fade-in-0 zoom-in-95 data-[side=top]:slide-in-from-bottom-2 duration-150 z-50 ring-1 ring-black/5 dark:ring-white/10"
                                    >
                                        {/* Clean Modal Header */}
                                        <div className="px-2 pt-1 pb-2 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800">
                                            <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                                            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                                Billing & Payments
                                            </span>
                                        </div>

                                        {/* Option 1: Bills & Invoices */}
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
                                                        ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-400 dark:border-blue-700 text-blue-900 dark:text-blue-100 shadow-xs ring-1 ring-blue-500/20'
                                                        : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/90 dark:border-slate-800/80 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 hover:border-blue-200 dark:hover:border-blue-800 text-slate-800 dark:text-slate-100'
                                                } active:scale-[0.98]`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <Receipt className="size-6 shrink-0 stroke-[2] text-blue-600 dark:text-blue-400" />
                                                    <div className="flex flex-col min-w-0 text-left">
                                                        <span className="text-xs font-bold leading-tight truncate text-slate-900 dark:text-white">
                                                            Monthly Rent Bills
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate mt-0.5">
                                                            View monthly rent & dues
                                                        </span>
                                                    </div>
                                                </div>
                                                <ChevronRight
                                                    className={`size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                                                        currentUrl.startsWith(
                                                            '/vendor/billing',
                                                        )
                                                            ? 'text-blue-600 dark:text-blue-400'
                                                            : 'text-slate-400 dark:text-slate-500 group-hover:text-blue-500'
                                                    }`}
                                                />
                                            </Link>
                                        </DropdownMenuItem>

                                        {/* Option 2: Payment Records & Receipts */}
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
                                                        ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 shadow-xs ring-1 ring-emerald-500/20'
                                                        : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/90 dark:border-slate-800/80 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 hover:border-emerald-200 dark:hover:border-emerald-800 text-slate-800 dark:text-slate-100'
                                                } active:scale-[0.98]`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <History className="size-6 shrink-0 stroke-[2] text-emerald-600 dark:text-emerald-400" />
                                                    <div className="flex flex-col min-w-0 text-left">
                                                        <span className="text-xs font-bold leading-tight truncate text-slate-900 dark:text-white">
                                                            Payment Records & Receipts
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight truncate mt-0.5">
                                                            Official receipts & payment records
                                                        </span>
                                                    </div>
                                                </div>
                                                <ChevronRight
                                                    className={`size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                                                        currentUrl.startsWith(
                                                            '/vendor/payment-history',
                                                        )
                                                            ? 'text-emerald-600 dark:text-emerald-400'
                                                            : 'text-slate-400 dark:text-slate-500 group-hover:text-emerald-500'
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
                                    className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-all select-none group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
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
                                className={`relative flex flex-col items-center justify-center min-h-[46px] rounded-xl py-1 px-0.5 transition-all select-none group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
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
