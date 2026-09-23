import { OfflineState } from '@/components/OfflineState';
import { Button } from '@/components/ui/button';
import {
    DashboardSkeleton,
    DualPanelSkeleton,
    PageNavigateSkeleton,
    StallMappingSkeleton,
    TableSkeletonPage,
} from '@/components/ui/loading/skeleton-patterns';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import { useOptimisticNavigation } from '@/lib/optimistic-navigation';
import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import * as React from 'react';

type Props = React.ComponentProps<'main'> & {
    variant?: 'header' | 'sidebar';
};

/**
 * Shared layout skeletons by URL fragment.
 * Same layouts reuse the same skeleton across Vendor / RCC / Market Supervisor.
 */
const skeletonMap: Record<string, React.FC> = {
    // Dashboards (all roles) + chart/report pages
    '/dashboard': DashboardSkeleton,
    '/payment-reports': DashboardSkeleton,

    // Table / list pages
    '/manage-vendors': TableSkeletonPage,
    '/rental-applications': TableSkeletonPage,
    '/manage-payments': TableSkeletonPage,
    '/billing-history': TableSkeletonPage,
    '/payment-history': TableSkeletonPage,
    '/rental-application': TableSkeletonPage,
    '/payments-history': TableSkeletonPage,
    '/payment-transaction/scan-qr': DualPanelSkeleton,
    '/payment-transaction': TableSkeletonPage,

    // Map
    '/stall-mapping': StallMappingSkeleton,

    // Dual panel (My Stall)
    '/mystall': DualPanelSkeleton,
};

function getNavigateSkeleton(pendingUrl: string | null) {
    if (!pendingUrl) return <PageNavigateSkeleton />;

    // Prefer longest match so /payment-transaction/scan-qr wins over /payment-transaction
    const match = Object.keys(skeletonMap)
        .filter((key) => pendingUrl.includes(key))
        .sort((a, b) => b.length - a.length)[0];

    const Skeleton = match ? skeletonMap[match] : PageNavigateSkeleton;

    return <Skeleton />;
}

export function AppContent({ variant = 'header', children, ...props }: Props) {
    const {
        isNavigating,
        pendingUrl,
        failedOfflineUrl,
        clearFailedOfflineUrl,
    } = useOptimisticNavigation();
    const { isOnline, retry } = useConnectionState();

    const showOfflineState =
        (!isOnline && failedOfflineUrl !== null) || (!isOnline && isNavigating);

    let content: React.ReactNode = children;

    if (showOfflineState) {
        const targetUrl = failedOfflineUrl || pendingUrl;
        content = (
            <div className="flex flex-1 items-center justify-center min-h-[400px]">
                <OfflineState
                    fullPage
                    title="You're Offline"
                    description="Cannot load this page without an active internet connection. Check your connection and try again."
                    onRetry={async () => {
                        await retry();
                        if (targetUrl) {
                            router.visit(targetUrl);
                        }
                    }}
                    secondaryAction={
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => clearFailedOfflineUrl()}
                            className="h-9 px-3.5 text-xs sm:text-sm font-medium gap-1.5 cursor-pointer"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Stay on current page</span>
                        </Button>
                    }
                />
            </div>
        );
    } else if (isNavigating) {
        content = getNavigateSkeleton(pendingUrl);
    }

    if (variant === 'sidebar') {
        return (
            <main
                className="bg-slate-100/90 dark:bg-gray-900 min-w-0 flex-1 min-h-0 h-full overflow-y-auto overflow-x-hidden flex flex-col transition-colors duration-300 p-2.5 sm:p-3.5 md:p-4 pb-12 sm:pb-16 md:pb-20"
                {...props}
            >
                {content}
            </main>
        );
    }

    return (
        <main
            className="mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 rounded-xl bg-slate-100 dark:bg-gray-900 overflow-y-auto overflow-x-hidden transition-colors duration-300 pb-12 sm:pb-16 md:pb-20"
            {...props}
        >
            {content}
        </main>
    );
}
