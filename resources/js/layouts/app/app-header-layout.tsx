import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppHeaderLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell
            variant="header"
            className="flex flex-col min-h-screen w-full"
        >
            <AppSidebarHeader breadcrumbs={breadcrumbs} />

            <div className="flex flex-1 overflow-hidden pt-18">
                <main className="flex-1 overflow-y-auto bg-[#f8fafc] dark:bg-gray-900 max-lg:[zoom:0.8]">
                    <AppContent variant="header">{children}</AppContent>
                </main>
            </div>
        </AppShell>
    );
}
