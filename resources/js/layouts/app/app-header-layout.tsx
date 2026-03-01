import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        // flex-col stacks the Header on top of the Sidebar/Content area
        <AppShell className="flex flex-col h-screen w-full">
            {/* 1. Header: Full width across the top */}
            <AppSidebarHeader breadcrumbs={breadcrumbs} />

            <div className="flex flex-1 overflow-hidden">
                {/* 2. Sidebar: Vertical navigation fixed to the left */}
                <AppSidebar />

                {/* 3. Main Content: Fills the remaining viewport space */}
                <main className="flex-1 overflow-y-auto bg-[#f8fafc] max-lg:[zoom:0.8]">
                    <AppContent variant="sidebar">{children} </AppContent>
                </main>
            </div>
        </AppShell>
    );
}
