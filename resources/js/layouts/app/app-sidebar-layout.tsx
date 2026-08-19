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
            <div className="flex flex-col flex-1 min-w-0 h-svh max-h-svh overflow-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <SidebarInset className="pt-18 min-w-0 flex-1 min-h-0 h-full overflow-hidden box-border flex flex-col">
                    <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
                        <AppContent variant="sidebar">{children}</AppContent>
                    </div>
                </SidebarInset>
            </div>
        </AppShell>
    );
}
