import { PesoSign } from '@/components/CurrencyIcon';
import { Link } from '@inertiajs/react';
import { Building, SquareArrowOutUpRight, Users } from 'lucide-react';
import { useState } from 'react';
import { route } from 'ziggy-js';

interface DashboardStats {
    vendors: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface DashboardMetricsProps {
    stats: DashboardStats;
}

export default function Metrics({ stats }: DashboardMetricsProps) {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');

    return (
        <>
            {/* METRICS - 2x2 on mobile, 4 columns on lg screens */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-2.5">
                {/* Card 1: Total Vendors */}
                <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-blue-400/60 hover:bg-blue-150 overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                    <Users className="absolute top-3 -right-1 w-8 sm:w-10 h-8 sm:h-10 text-blue-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.manage-vendors.index')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-blue-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[9.5px] sm:text-[10px] font-semibold text-blue-800 uppercase tracking-wide truncate">
                                Total Vendors
                            </p>
                            <p className="text-base md:text-lg font-bold text-blue-900 mt-0.5 leading-tight truncate">
                                {stats.vendors}
                            </p>
                            <p className="hidden sm:block text-[10px] text-blue-700 mt-0.5 truncate">
                                Active vendors
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 2: Occupied Stalls */}
                <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-amber-400/60 hover:bg-amber-150 overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>
                    <Building className="absolute top-3 -right-1 w-8 sm:w-10 h-8 sm:h-10 text-amber-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.stall-mapping')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-amber-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[9.5px] sm:text-[10px] font-semibold text-amber-800 uppercase tracking-wide truncate">
                                Occupied Stalls
                            </p>
                            <p className="text-base md:text-lg font-bold text-amber-900 mt-0.5 leading-tight truncate">
                                {stats.occupied}
                            </p>
                            <p className="hidden sm:block text-[10px] text-amber-700 mt-0.5 truncate">
                                Stalls occupied
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 3: Vacant Stalls */}
                <div className="relative bg-indigo-100/70 border border-indigo-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-indigo-400/60 hover:bg-indigo-150 overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600"></div>
                    <Building className="absolute top-3 -right-1 w-8 sm:w-10 h-8 sm:h-10 text-indigo-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.stall-mapping')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-indigo-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[9.5px] sm:text-[10px] font-semibold text-indigo-800 uppercase tracking-wide truncate">
                                Vacant Stalls
                            </p>
                            <p className="text-base md:text-lg font-bold text-indigo-900 mt-0.5 leading-tight truncate">
                                {stats.available}
                            </p>
                            <p className="hidden sm:block text-[10px] text-indigo-700 mt-0.5 truncate">
                                Available for lease
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 4: Revenue */}
                <div className="relative bg-green-100/60 border border-green-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-green-400/60 hover:bg-green-150 overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-600"></div>
                    <PesoSign className="absolute top-3 -right-1 w-8 sm:w-10 h-8 sm:h-10 text-green-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.payment-reports.index')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-green-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[9.5px] sm:text-[10px] font-semibold text-green-800 uppercase tracking-wide truncate">
                                Revenue
                            </p>
                            <p className="text-base md:text-lg font-bold text-green-900 mt-0.5 leading-tight truncate">
                                ₱{stats.revenue.toLocaleString()}
                            </p>

                            <div className="mt-1">
                                <select
                                    value={selectedEstablishment}
                                    onChange={(e) =>
                                        setSelectedEstablishment(e.target.value)
                                    }
                                    className="w-full text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded border border-green-300/50 bg-white/80 text-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent truncate"
                                >
                                    <option value="all">
                                        All Areas
                                    </option>
                                    <option value="building-a">
                                        Building A
                                    </option>
                                    <option value="building-b">
                                        Building B
                                    </option>
                                    <option value="building-c">
                                        Building C
                                    </option>
                                    <option value="food-court">
                                        Food Court
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
