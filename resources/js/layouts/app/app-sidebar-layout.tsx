import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { AppMobileNav } from '@/components/mobile-nav/AppMobileNav';
import { NetworkStatusBanner } from '@/components/NetworkStatusBanner';
import SessionTimeoutWarning from '@/components/SessionTimeoutWarning';
import { SidebarInset } from '@/components/ui/sidebar';
import VendorFloatingSupport from '@/components/VendorFloatingSupport';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <SessionTimeoutWarning />
            {/* Accessible Skip Link for keyboard and screen reader navigation */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white text-xs font-semibold"
            >
                Skip to main content
            </a>

            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0 h-svh max-h-svh overflow-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />

                {/* Animated Network Status Notification */}
                <NetworkStatusBanner />

                <SidebarInset className="pt-14 md:pt-18 min-w-0 flex-1 min-h-0 h-full overflow-hidden box-border flex flex-col">
                    <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
                        <AppContent id="main-content" variant="sidebar">
                            {children}
                        </AppContent>
                    </div>
                </SidebarInset>
            </div>

            <VendorFloatingSupport />
            <AppMobileNav />
        </AppShell>
    );
}
