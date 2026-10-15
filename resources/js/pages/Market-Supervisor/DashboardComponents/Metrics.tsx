import { Link } from '@inertiajs/react';
import { Building, SquareArrowOutUpRight, Users } from 'lucide-react';
import { route } from 'ziggy-js';
import { PesoSign } from '@/components/CurrencyIcon';

interface DashboardStats {
    vendors: number;
    total?: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface DashboardMetricsProps {
    stats: DashboardStats;
}

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

export default function Metrics({ stats }: DashboardMetricsProps) {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {/* Card 1: Total Vendors */}
            <div className="relative bg-blue-100/80 dark:bg-blue-950/40 border border-blue-300/50 dark:border-blue-800/40 rounded-xl p-2.5 sm:p-3 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                <Users className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('market-supervisor.manage-vendors.index')}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-blue-700 dark:text-blue-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Vendors"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wide truncate">
                            Total Vendors
                        </p>
                        <p className="text-base sm:text-xl font-bold text-blue-950 dark:text-blue-100 mt-0.5 truncate">
                            {stats.vendors.toLocaleString()}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-blue-700/80 dark:text-blue-400 mt-0.5 truncate">
                            Registered market vendors
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 2: Occupied Stalls */}
            <div className="relative bg-amber-100/70 dark:bg-amber-950/40 border border-amber-300/50 dark:border-amber-800/40 rounded-xl p-2.5 sm:p-3 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-600" />
                <Building className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('market-supervisor.stall-mapping')}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Stall Mapping"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <Building className="w-5 h-5 sm:w-6 sm:h-6 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wide truncate">
                            Occupied Stalls
                        </p>
                        <p className="text-base sm:text-xl font-bold text-amber-950 dark:text-amber-100 mt-0.5 truncate">
                            {stats.occupied.toLocaleString()}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-amber-700/80 dark:text-amber-400 mt-0.5 truncate">
                            Currently leased stalls
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3: Vacant Stalls */}
            <div className="relative bg-indigo-100/70 dark:bg-indigo-950/40 border border-indigo-300/50 dark:border-indigo-800/40 rounded-xl p-2.5 sm:p-3 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600" />
                <Building className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-indigo-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('market-supervisor.stall-mapping')}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-indigo-700 dark:text-indigo-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Available Stalls"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <Building className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-700 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 uppercase tracking-wide truncate">
                            Vacant Stalls
                        </p>
                        <p className="text-base sm:text-xl font-bold text-indigo-950 dark:text-indigo-100 mt-0.5 truncate">
                            {stats.available.toLocaleString()}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-indigo-700/80 dark:text-indigo-400 mt-0.5 truncate">
                            Available for lease
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 4: Total Revenue */}
            <div className="relative bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/50 dark:border-emerald-800/40 rounded-xl p-2.5 sm:p-3 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600" />
                <PesoSign className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-emerald-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('market-supervisor.payment-reports.index')}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-emerald-700 dark:text-emerald-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Payment Reports"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <PesoSign className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide truncate">
                            Total Revenue
                        </p>
                        <p className="text-base sm:text-xl font-bold text-emerald-950 dark:text-emerald-100 mt-0.5 truncate">
                            {formatPHP(stats.revenue)}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-emerald-700/80 dark:text-emerald-400 mt-0.5 truncate">
                            Overall collections recorded
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
