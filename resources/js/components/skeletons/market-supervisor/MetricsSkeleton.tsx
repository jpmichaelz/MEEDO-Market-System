import { Skeleton } from '@/components/ui/skeleton';

export default function MetricsSkeleton() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4].map((i) => (
                <div
                    key={i}
                    className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gray-800/40 flex items-center justify-between"
                >
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24 bg-slate-200 dark:bg-gray-700" />
                        <Skeleton className="h-7 w-16 bg-slate-200 dark:bg-gray-700" />
                        <Skeleton className="h-3 w-28 bg-slate-200 dark:bg-gray-700" />
                    </div>
                    <Skeleton className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-gray-700" />
                </div>
            ))}
        </div>
    );
}
