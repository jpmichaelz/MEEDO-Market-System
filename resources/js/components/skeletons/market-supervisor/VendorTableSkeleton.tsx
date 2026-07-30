import { Skeleton } from '@/components/ui/skeleton';

export default function VendorTableSkeleton() {
    return (
        <div className="space-y-4">
            {/* Filter / Search bar skeleton */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gray-800/40">
                <Skeleton className="h-10 w-full sm:w-72 bg-slate-200 dark:bg-gray-700 rounded-lg" />
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Skeleton className="h-10 w-32 bg-slate-200 dark:bg-gray-700 rounded-lg" />
                    <Skeleton className="h-10 w-32 bg-slate-200 dark:bg-gray-700 rounded-lg" />
                </div>
            </div>

            {/* Table skeleton */}
            <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-gray-800 flex items-center justify-between">
                    <Skeleton className="h-5 w-32 bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-5 w-24 bg-slate-200 dark:bg-gray-700" />
                </div>

                <div className="divide-y divide-slate-100 dark:divide-gray-800">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="p-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-10 w-10 rounded-full bg-slate-200 dark:bg-gray-700" />
                                <div className="space-y-1.5">
                                    <Skeleton className="h-4 w-40 bg-slate-200 dark:bg-gray-700" />
                                    <Skeleton className="h-3 w-56 bg-slate-200 dark:bg-gray-700" />
                                </div>
                            </div>
                            <div className="hidden md:flex items-center gap-6">
                                <Skeleton className="h-4 w-28 bg-slate-200 dark:bg-gray-700" />
                                <Skeleton className="h-6 w-20 rounded-full bg-slate-200 dark:bg-gray-700" />
                            </div>
                            <Skeleton className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-gray-700" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
