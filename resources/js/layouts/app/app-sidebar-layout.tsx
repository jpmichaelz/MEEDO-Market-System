// resources/js/layouts/app/app-sidebar-layout.tsx

import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { SidebarInset } from '@/components/ui/sidebar';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <SidebarInset className="pt-18 min-w-0">
                    <div className="flex flex-1 flex-col min-w-0">
                        <AppContent variant="sidebar">{children}</AppContent>
                    </div>
                </SidebarInset>
            </div>
        </AppShell>
    );
}
