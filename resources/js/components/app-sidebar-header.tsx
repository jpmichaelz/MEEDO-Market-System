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
            className="bg-white dark:bg-[#0f172a] flex h-18 items-center gap-6 border-b-4 border-blue-500 dark:border-blue-500/50 px-4 w-full fixed top-0 left-0 right-0 z-50 transition-colors duration-300"
        >
            {/* Desktop Sidebar Toggle */}
            <SidebarTrigger className="hidden md:flex cursor-pointer" />

            {/* Mobile Menu Trigger */}
            <SidebarTrigger className="md:hidden cursor-pointer" />

            {/* Logo - Removed fixed h-10 w-10 */}
            <div className="flex-shrink-0 py-2">
                <Link href={home().url}>
                    <SystemLogoAdminSide />
                </Link>
            </div>

            {/* Breadcrumbs — grows to fill remaining space */}
            {breadcrumbs.length > 0 && (
                <div className="flex items-center min-w-0 flex-grow border-l-2 pl-4 border-blue-300 hidden md:flex">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            )}

            {/* NavUser — pushed to right with ml-auto */}
            <div className="ml-auto flex-shrink-0">
                <NavUser />
            </div>
        </header>
    );
}
