import { Skeleton } from '@/components/ui/skeleton';

export default function StallUtilizationSkeleton() {
    return (
        <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-gray-800/40 p-4 space-y-4 flex flex-col justify-between">
            <div className="space-y-1">
                <Skeleton className="h-5 w-32 bg-slate-200 dark:bg-gray-700" />
                <Skeleton className="h-3 w-48 bg-slate-200 dark:bg-gray-700" />
            </div>

            <div className="flex justify-center items-center py-6">
                <Skeleton className="h-36 w-36 rounded-full bg-slate-200 dark:bg-gray-700" />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-gray-700/50">
                <div className="space-y-1">
                    <Skeleton className="h-3 w-16 bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-5 w-12 bg-slate-200 dark:bg-gray-700" />
                </div>
                <div className="space-y-1">
                    <Skeleton className="h-3 w-16 bg-slate-200 dark:bg-gray-700" />
                    <Skeleton className="h-5 w-12 bg-slate-200 dark:bg-gray-700" />
                </div>
            </div>
        </div>
    );
}
