import { Link } from '@inertiajs/react';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { NavUser } from '@/components/nav-user';
import { SidebarTrigger } from '@/components/ui/sidebar';

import SystemLogoAdminSide from '@/pages/Landing-Page/SystemLogoAdminSide';
import { home } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header
            data-fixed-compensate="true"
            className="bg-white dark:bg-gray-900 flex h-18 items-center gap-4 border-b border-slate-200 dark:border-gray-800 px-4 sm:px-6 w-full fixed top-0 left-0 right-0 z-50 transition-colors duration-300"
        >
            {/* Sidebar Trigger (Hamburger Icon) - Visible only on mobile */}
            <SidebarTrigger className="shrink-0 md:hidden" />

            {/* Logo - Removed fixed h-10 w-10 */}
            <div className="shrink-0 py-2">
                <Link href={home().url}>
                    <SystemLogoAdminSide />
                </Link>
            </div>

            {/* Breadcrumbs — grows to fill remaining space */}
            {breadcrumbs.length > 0 && (
                <div className="flex items-center min-w-0 flex-grow border-l border-slate-200 dark:border-slate-800 pl-4 hidden md:flex">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            )}

            {/* NavUser — pushed to right with ml-auto */}
            <div className="ml-auto shrink-0">
                <NavUser />
            </div>
        </header>
    );
}
