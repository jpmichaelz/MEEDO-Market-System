import {
    DashboardSkeleton,
    DualPanelSkeleton,
    FormPageSkeleton,
    PageNavigateSkeleton,
    StallMappingSkeleton,
    TableSkeletonPage,
} from '@/components/ui/loading/skeleton-patterns';
import { SidebarInset } from '@/components/ui/sidebar';
import { useOptimisticNavigation } from '@/lib/optimistic-navigation';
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

    // Form / upload
    '/letter-of-intent': FormPageSkeleton,
    '/LetterOfIntent': FormPageSkeleton,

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
    const { isNavigating, pendingUrl } = useOptimisticNavigation();
    const content = isNavigating ? getNavigateSkeleton(pendingUrl) : children;

    if (variant === 'sidebar') {
        return (
            <SidebarInset className="bg-gray-50 min-w-0" {...props}>
                <div className="flex-1 min-w-0">{content}</div>
            </SidebarInset>
        );
    }

    return (
        <main
            className="mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 rounded-xl"
            {...props}
        >
            {content}
        </main>
    );
}
