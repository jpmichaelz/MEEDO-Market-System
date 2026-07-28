import { Link } from '@inertiajs/react';
import {
    Building,
    CheckCircle2,
    SquareArrowOutUpRight,
    Store,
    Users,
} from 'lucide-react';
import { route } from 'ziggy-js';

interface DashboardStats {
    vendors: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface HeadMetricsProps {
    stats: DashboardStats;
}

export default function Metrics({ stats }: HeadMetricsProps) {
    const totalStalls = stats.occupied + stats.available;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Card 1: Total Vendors */}
            <div className="relative bg-blue-100/80 dark:bg-blue-950/40 border border-blue-300/50 dark:border-blue-800/40 rounded-xl p-4 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                <Users className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('head.manage-users')}
                    className="relative z-10 float-right p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 text-blue-700 dark:text-blue-300 hover:bg-white dark:hover:bg-slate-800 hover:scale-110 transition-all duration-200 backdrop-blur-sm shadow-xs"
                    title="View Users"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-3">
                    <div className="p-2.5 bg-blue-600 rounded-lg shadow-sm text-white">
                        <Users className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wide">
                            Total Vendors
                        </p>
                        <p className="text-2xl font-bold text-blue-950 dark:text-blue-100 mt-1">
                            {stats.vendors.toLocaleString()}
                        </p>
                        <p className="text-xs text-blue-700/80 dark:text-blue-400 mt-0.5">
                            Registered market vendors
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 2: Total Stalls */}
            <div className="relative bg-amber-100/70 dark:bg-amber-950/40 border border-amber-300/50 dark:border-amber-800/40 rounded-xl p-4 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>
                <Building className="absolute top-6 -right-2 w-20 h-20 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('head.reports.index')}
                    className="relative z-10 float-right p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800 hover:scale-110 transition-all duration-200 backdrop-blur-sm shadow-xs"
                    title="View Reports"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-3">
                    <div className="p-2.5 bg-amber-600 rounded-lg shadow-sm text-white">
                        <Building className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wide">
                            Total Stalls
                        </p>
                        <p className="text-2xl font-bold text-amber-950 dark:text-amber-100 mt-1">
                            {totalStalls.toLocaleString()}
                        </p>
                        <p className="text-xs text-amber-700/80 dark:text-amber-400 mt-0.5">
                            Total market capacity
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3: Occupied Stalls */}
            <div className="relative bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/50 dark:border-emerald-800/40 rounded-xl p-4 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600"></div>
                <CheckCircle2 className="absolute top-6 -right-2 w-20 h-20 text-emerald-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('head.reports.index')}
                    className="relative z-10 float-right p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 text-emerald-700 dark:text-emerald-300 hover:bg-white dark:hover:bg-slate-800 hover:scale-110 transition-all duration-200 backdrop-blur-sm shadow-xs"
                    title="View Reports"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-3">
                    <div className="p-2.5 bg-emerald-600 rounded-lg shadow-sm text-white">
                        <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                            Occupied Stalls
                        </p>
                        <p className="text-2xl font-bold text-emerald-950 dark:text-emerald-100 mt-1">
                            {stats.occupied.toLocaleString()}
                        </p>
                        <p className="text-xs text-emerald-700/80 dark:text-emerald-400 mt-0.5">
                            Currently rented & active
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 4: Vacant Stalls */}
            <div className="relative bg-indigo-100/70 dark:bg-indigo-950/40 border border-indigo-300/50 dark:border-indigo-800/40 rounded-xl p-4 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600"></div>
                <Store className="absolute top-6 -right-2 w-20 h-20 text-indigo-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('head.reports.index')}
                    className="relative z-10 float-right p-1.5 rounded-lg bg-white/80 dark:bg-slate-800/80 text-indigo-700 dark:text-indigo-300 hover:bg-white dark:hover:bg-slate-800 hover:scale-110 transition-all duration-200 backdrop-blur-sm shadow-xs"
                    title="View Reports"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-3">
                    <div className="p-2.5 bg-indigo-600 rounded-lg shadow-sm text-white">
                        <Store className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-indigo-800 dark:text-indigo-300 uppercase tracking-wide">
                            Vacant Stalls
                        </p>
                        <p className="text-2xl font-bold text-indigo-950 dark:text-indigo-100 mt-1">
                            {stats.available.toLocaleString()}
                        </p>
                        <p className="text-xs text-indigo-700/80 dark:text-indigo-400 mt-0.5">
                            Available for new applicants
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
