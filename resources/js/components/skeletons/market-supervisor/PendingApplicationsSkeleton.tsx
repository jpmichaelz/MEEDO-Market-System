import { Skeleton } from '@/components/ui/skeleton';

export default function PendingApplicationsSkeleton() {
    return (
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gray-800/40 p-4 space-y-4">
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <Skeleton className="h-5 w-40 bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-3 w-56 bg-slate-200 dark:bg-gray-700" />
                </div>
                <Skeleton className="h-4 w-16 bg-slate-200 dark:bg-gray-700" />
            </div>

            <div className="space-y-2.5">
                {[1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="p-3 rounded-lg border border-slate-200/70 dark:border-white/5 bg-white dark:bg-gray-900/50 flex items-center justify-between"
                    >
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-gray-700" />
                            <div className="space-y-1.5">
                                <Skeleton className="h-4 w-32 bg-slate-200 dark:bg-gray-700" />
                                <Skeleton className="h-3 w-44 bg-slate-200 dark:bg-gray-700" />
                            </div>
                        </div>
                        <Skeleton className="h-6 w-20 rounded-full bg-slate-200 dark:bg-gray-700" />
                    </div>
                ))}
            </div>
        </div>
    );
}
