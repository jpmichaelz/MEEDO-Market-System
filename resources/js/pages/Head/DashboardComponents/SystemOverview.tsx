import { Link } from '@inertiajs/react';
import {
    Activity,
    ArrowUpRight,
    CheckCircle,
    PhilippinePeso,
    TrendingUp,
} from 'lucide-react';
import { route } from 'ziggy-js';

interface SystemOverviewProps {
    total?: number;
    revenue: number;
    occupied: number;
    available: number;
}

export default function SystemOverview({
    total,
    revenue,
    occupied,
    available,
}: SystemOverviewProps) {
    const totalStalls = total ?? occupied + available;
    const occupancyRate =
        totalStalls > 0 ? Math.round((occupied / totalStalls) * 100) : 0;

    return (
        <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] p-3 sm:p-4 shadow-2xs transition-colors duration-300">
            <div className="flex items-center justify-between mb-3">
                <div>
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        System Operations Summary
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-0.5">
                        Real-time status and high-level market indicators
                    </p>
                </div>
                <Link
                    href={route('head.reports.index')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                >
                    Detailed Reports
                    <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            </div>

            <div className="space-y-2.5">
                {/* System Health Card */}
                <div className="bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 rounded-lg p-2.5 sm:p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-emerald-600 text-white rounded-md shadow-2xs">
                            <CheckCircle className="w-4 h-4" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                                    System Status
                                </span>
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-200/70 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 uppercase tracking-wider">
                                    Operational
                                </span>
                            </div>
                            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400 mt-0.5">
                                All market services and transaction services are fully online.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Grid for Monthly Revenue & Occupancy Rate */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 rounded-lg p-2.5 sm:p-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                                    Est. Monthly Revenue
                                </p>
                                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-0.5">
                                    <span>₱</span>
                                    <span>{revenue.toLocaleString()}</span>
                                </p>
                            </div>
                            <div className="p-2 bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-md">
                                <PhilippinePeso className="w-4 h-4" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 rounded-lg p-2.5 sm:p-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wide">
                                    Stall Occupancy Rate
                                </p>
                                <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                                    {occupancyRate}%
                                </p>
                            </div>
                            <div className="p-2 bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-md">
                                <TrendingUp className="w-4 h-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
