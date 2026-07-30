import { Skeleton } from '@/components/ui/skeleton';

export default function ApplicationsListSkeleton() {
    return (
        <div className="space-y-4">
            {/* Filter / Search header skeleton */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gray-800/40">
                <Skeleton className="h-10 w-full sm:w-64 bg-slate-200 dark:bg-gray-700 rounded-lg" />
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Skeleton className="h-9 w-24 bg-slate-200 dark:bg-gray-700 rounded-full" />
                    <Skeleton className="h-9 w-24 bg-slate-200 dark:bg-gray-700 rounded-full" />
                    <Skeleton className="h-9 w-24 bg-slate-200 dark:bg-gray-700 rounded-full" />
                </div>
            </div>

            {/* List items skeleton */}
            <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div
                        key={i}
                        className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-gray-700" />
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-48 bg-slate-200 dark:bg-gray-700" />
                                <Skeleton className="h-3 w-64 bg-slate-200 dark:bg-gray-700" />
                            </div>
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-center">
                            <Skeleton className="h-6 w-24 rounded-full bg-slate-200 dark:bg-gray-700" />
                            <Skeleton className="h-9 w-28 rounded-lg bg-slate-200 dark:bg-gray-700" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
