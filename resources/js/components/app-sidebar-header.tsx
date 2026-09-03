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
            className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md flex h-14 md:h-18 items-center gap-3 sm:gap-4 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 w-full fixed top-0 left-0 right-0 z-50 transition-all duration-200 shadow-2xs"
        >
            {/* Logo */}
            <div className="shrink-0 py-1 flex items-center">
                <Link href={home().url} className="flex items-center">
                    <SystemLogoAdminSide />
                </Link>
            </div>

            {/* Vertical Blue Border Separator & Breadcrumbs */}
            {breadcrumbs.length > 0 && (
                <div className="flex items-center min-w-0 flex-grow border-l-2 border-l-blue-600/70 dark:border-l-blue-500/70 pl-4 hidden md:flex h-7">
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
