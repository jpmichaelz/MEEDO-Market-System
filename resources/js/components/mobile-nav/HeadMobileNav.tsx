import { Link, usePage } from '@inertiajs/react';
import { Archive, FileChartPie, LayoutGrid, User, Users } from 'lucide-react';
import { useState } from 'react';

import { MobileActionSheet } from '@/components/mobile-nav/MobileActionSheet';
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

    // 4 High-Level Executive Tabs + Account Sheet:
    // 1. Dashboard -> /head/dashboard
    // 2. Users -> /head/manage-users
    // 3. Reports -> /head/reports
    // 4. Audit -> /archive (System-wide activity logs)
    // 5. Account -> Profile & System Settings Sheet
    const navTabs = [
        {
            label: 'Dashboard',
            href: headDashboard().url,
            icon: LayoutGrid,
            active:
                currentUrl === headDashboard().url ||
                currentUrl.startsWith('/head/dashboard?'),
        },
        {
            label: 'Users',
            href: manageUsers().url,
            icon: Users,
            badge: pendingUsers,
            badgeVariant: 'warning' as const,
            active: currentUrl.startsWith('/head/manage-users'),
        },
        {
            label: 'Reports',
            href: '/head/reports',
            icon: FileChartPie,
            active: currentUrl.startsWith('/head/reports'),
        },
        {
            label: 'Audit',
            href: '/archive',
            icon: Archive,
            active: currentUrl.startsWith('/archive'),
        },
    ];

    return (
        <>
            <nav
                aria-label="MEEDO Head Mobile Navigation"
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
                                        <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center bg-amber-500 text-white ring-2 ring-white dark:ring-slate-950 shadow-xs">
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

                    {/* Tab 5: Account & Support Sheet */}
                    <button
                        type="button"
                        onClick={() => setSheetOpen(true)}
                        aria-label="Open Head Administrator Menu"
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
                            <User
                                className={`size-5 transition-transform duration-200 ${
                                    sheetOpen
                                        ? 'scale-105 stroke-[2.25]'
                                        : 'stroke-[1.75]'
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
                title="Administrator Menu & Account"
            />
        </>
    );
}
