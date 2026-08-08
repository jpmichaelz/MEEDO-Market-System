import { Skeleton } from '@/components/ui/skeleton';

export default function VendorDashboardSkeleton() {
    return (
        <div className="space-y-4">
            {/* Header skeleton */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gray-800/40 space-y-2">
                <Skeleton className="h-6 w-48 bg-slate-200 dark:bg-gray-700" />
                <Skeleton className="h-4 w-72 bg-slate-200 dark:bg-gray-700" />
            </div>

            {/* Metrics cards skeleton - 2x2 on mobile, 4 columns on desktop */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="p-3 sm:p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] space-y-2 min-h-[110px]"
                    >
                        <Skeleton className="h-4 w-20 sm:w-28 bg-slate-200 dark:bg-gray-700" />
                        <Skeleton className="h-6 sm:h-7 w-16 sm:w-20 bg-slate-200 dark:bg-gray-700" />
                    </div>
                ))}
            </div>

            {/* Main content grid skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 p-5 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] space-y-4">
                    <Skeleton className="h-6 w-40 bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-24 w-full rounded-lg bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-24 w-full rounded-lg bg-slate-200 dark:bg-gray-700" />
                </div>
                <div className="p-5 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] space-y-4">
                    <Skeleton className="h-6 w-32 bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-40 w-full rounded-lg bg-slate-200 dark:bg-gray-700" />
                </div>
            </div>
        </div>
    );
}
