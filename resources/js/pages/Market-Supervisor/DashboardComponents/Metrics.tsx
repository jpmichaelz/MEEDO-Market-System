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
            {/* METRICS - 3 COLUMNS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-2 md:gap-2.5">
                {/* Card 1: Total Vendors */}
                <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-blue-400/60 hover:bg-blue-150 overflow-hidden group">
                    {/* Accent Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>

                    {/* Background Icon */}
                    <Users className="absolute top-3 -right-1 w-10 h-10 text-blue-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.manage-vendors.index')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-blue-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-semibold text-blue-800 uppercase tracking-wide">
                                Total Vendors
                            </p>
                            <p className="text-base md:text-lg font-bold text-blue-900 mt-0.5 leading-tight">
                                {stats.vendors}
                            </p>
                            <p className="text-[10px] text-blue-700 mt-0.5">
                                Active vendors
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 2: Total Stalls */}
                <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-amber-400/60 hover:bg-amber-150 overflow-hidden group">
                    {/* Accent Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>

                    {/* Background Icon */}
                    <Building className="absolute top-3 -right-1 w-10 h-10 text-amber-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.stall-mapping')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-amber-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-semibold text-amber-800 uppercase tracking-wide">
                                Total Stalls
                            </p>
                            <p className="text-base md:text-lg font-bold text-amber-900 mt-0.5 leading-tight">
                                {stats.occupied + stats.available}
                            </p>
                            <p className="text-[10px] text-amber-700 mt-0.5">
                                Total capacity
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 3: Revenue */}
                <div className="relative bg-green-100/60 border border-green-300/50 rounded-lg p-2 md:p-2.5 shadow-xs hover:shadow-md transition-all duration-200 ease-out hover:border-green-400/60 hover:bg-green-150 overflow-hidden group">
                    {/* Accent Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-600"></div>

                    {/* Background Icon */}
                    <PesoSign className="absolute top-3 -right-1 w-10 h-10 text-green-500 opacity-10 transition-all duration-200 group-hover:scale-110" />

                    <Link
                        href={route('market-supervisor.payment-reports.index')}
                        className="relative z-10 float-right p-0.5 rounded-xs bg-white/80 text-green-700 hover:bg-white transition-all duration-200 backdrop-blur-xs"
                    >
                        <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-1.5 mt-0.5">
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-semibold text-green-800 uppercase tracking-wide">
                                Revenue
                            </p>
                            <p className="text-base md:text-lg font-bold text-green-900 mt-0.5 leading-tight">
                                ₱{stats.revenue.toLocaleString()}
                            </p>

                            <div className="mt-1">
                                <select
                                    value={selectedEstablishment}
                                    onChange={(e) =>
                                        setSelectedEstablishment(e.target.value)
                                    }
                                    className="w-full text-[10px] px-1.5 py-0.5 rounded border border-green-300/50 bg-white/80 text-green-700 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="all">
                                        All Establishments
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
