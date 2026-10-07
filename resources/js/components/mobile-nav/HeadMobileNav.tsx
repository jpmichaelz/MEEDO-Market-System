import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    Archive,
    CircleHelp,
    FileChartPie,
    LayoutGrid,
    Menu,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import type {
    ActionSheetSection} from '@/components/mobile-nav/MobileActionSheet';
import {
    MobileActionSheet,
} from '@/components/mobile-nav/MobileActionSheet';
import { dashboard as headDashboard, manageUsers } from '@/routes/head';
import type { SharedData } from '@/types';

export default function HeadMobileNav() {
    const page = usePage<SharedData>();
    const auth = page.props?.auth;
    const role = auth?.user?.role;
    const navigationBadges = page.props?.navigationBadges || {};
    const [sheetOpen, setSheetOpen] = useState(false);

    if (role !== 'head') {
        return null;
    }

    const currentUrl = page.url || '';
    const pendingUsers = navigationBadges['manageUsers'] || 0;

    // Secondary categories organized for Head Administrator
    const headSections: ActionSheetSection[] = useMemo(
        () => [
            {
                title: 'Governance & Auditing',
                items: [
                    {
                        label: 'System Activity Logs',
                        href: '/activity-logs',
                        icon: Activity,
                        description: 'Comprehensive audit trail & user actions',
                    },
                    {
                        label: 'Archive & Master Records',
                        href: '/archive',
                        icon: Archive,
                        description: 'Historical records & archived entries',
                    },
                ],
            },
            {
                title: 'Support & Knowledgebase',
                items: [
                    {
                        label: 'Help & Documentation',
                        href: '/help',
                        icon: CircleHelp,
                        description: 'Administrative guides, policies & FAQs',
                    },
                ],
            },
        ],
        [],
    );

    // 4 High-Level Executive Tabs + 1 "More" Menu:
    // 1. Dashboard -> /head/dashboard
    // 2. Users -> /head/manage-users
    // 3. Reports -> /head/reports
    // 4. Audit -> /archive (System-wide activity logs)
    // 5. More -> Executive Operations & Account Action Sheet
    const navTabs = [
        {
            type: 'link' as const,
            label: 'Home',
            fullLabel: 'Executive Dashboard',
            href: headDashboard().url,
            icon: LayoutGrid,
            active:
                currentUrl === headDashboard().url ||
                currentUrl.startsWith('/head/dashboard?'),
        },
        {
            type: 'link' as const,
            label: 'Users',
            fullLabel: 'Manage Users',
            href: manageUsers().url,
            icon: Users,
            badge: pendingUsers,
            badgeVariant: 'warning' as const,
            active: currentUrl.startsWith('/head/manage-users'),
        },
        {
            type: 'link' as const,
            label: 'Reports',
            fullLabel: 'Executive Reports & Analytics',
            href: '/head/reports',
            icon: FileChartPie,
            active: currentUrl.startsWith('/head/reports'),
        },
        {
            type: 'link' as const,
            label: 'Audit',
            fullLabel: 'Archive & Auditing',
            href: '/archive',
            icon: Archive,
            active: currentUrl.startsWith('/archive'),
        },
        {
            type: 'menu' as const,
            label: 'More',
            fullLabel: 'Executive Operations & Account',
            icon: Menu,
            active: sheetOpen,
        },
    ];

    return (
        <>
            {/* Floating Island Dock (Modern App Navigation with Safe-Area clearance) */}
            <nav
                aria-label="MEEDO Head Mobile Navigation"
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
                                                    ? 'scale-105 stroke-[2.35] text-blue-600 dark:text-blue-400 fill-current'
                                                    : 'stroke-[2.1] text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                                            }`}
                                        />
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
                                                ? 'scale-105 stroke-[2.35] text-blue-600 dark:text-blue-400 fill-current'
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

            {/* Slide-Up Action Sheet */}
            <MobileActionSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                title="Executive Operations & Account"
                sections={headSections}
            />
        </>
    );
}

