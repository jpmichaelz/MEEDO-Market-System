import { FileText } from 'lucide-react';

import type { Application } from '../types';

interface ApplicationStatsProps {
    applications: Application[];
}

export default function ApplicationStats({
    applications,
}: ApplicationStatsProps) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="bg-blue-50/70 dark:bg-blue-950/30 p-3 sm:p-4 rounded-xl border border-blue-200/80 dark:border-blue-900/50 shadow-2xs">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-600 text-white shrink-0">
                        <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className="text-xs font-semibold text-blue-900 dark:text-blue-200 truncate">
                        Total Applications
                    </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 font-mono">
                    {applications.length}
                </p>
            </div>

            <div className="bg-amber-50/70 dark:bg-amber-950/30 p-3 sm:p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/50 shadow-2xs">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-500 text-white shrink-0">
                        <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className="text-xs font-semibold text-amber-900 dark:text-amber-200 truncate">
                        Pending
                    </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 font-mono">
                    {
                        applications.filter(
                            (app: Application) => app.status === 'pending',
                        ).length
                    }
                </p>
            </div>

            <div className="bg-emerald-50/70 dark:bg-emerald-950/30 p-3 sm:p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-900/50 shadow-2xs">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-emerald-600 text-white shrink-0">
                        <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200 truncate">
                        Approved
                    </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 font-mono">
                    {
                        applications.filter(
                            (app: Application) => app.status === 'approved',
                        ).length
                    }
                </p>
            </div>

            <div className="bg-rose-50/70 dark:bg-rose-950/30 p-3 sm:p-4 rounded-xl border border-rose-200/80 dark:border-rose-900/50 shadow-2xs">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-rose-600 text-white shrink-0">
                        <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <span className="text-xs font-semibold text-rose-900 dark:text-rose-200 truncate">
                        Rejected
                    </span>
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-2 font-mono">
                    {
                        applications.filter(
                            (app: Application) => app.status === 'rejected',
                        ).length
                    }
                </p>
            </div>
        </div>
    );
}
