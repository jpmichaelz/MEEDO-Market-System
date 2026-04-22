import {
    Building,
    DollarSign,
    Link,
    SquareArrowOutUpRight,
    Users,
} from 'lucide-react';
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
            {/* METRICS - 4 COLUMNS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {/* Card 1: Total Vendors */}
                <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-blue-400/60 hover:bg-blue-200 overflow-hidden group">
                    {/* Accent Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>

                    {/* Background Icon */}
                    <Users className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                    <Link
                        href={route('market-supervisor.manage-vendors.index')}
                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-blue-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                    >
                        <SquareArrowOutUpRight className="w-4 h-4" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-2 mt-1">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">
                                Total Vendors
                            </p>
                            <p className="text-lg font-bold text-blue-900 mt-0.5">
                                {stats.vendors}
                            </p>
                            <p className="text-xs text-blue-700 mt-0.5">
                                Active vendors
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 2: Total Stalls */}
                <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-amber-400/60 hover:bg-amber-200/80 overflow-hidden group">
                    {/* Accent Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>

                    {/* Background Icon */}
                    <Building className="absolute top-6 -right-2 w-20 h-20 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                    <Link
                        href={route('market-supervisor.stall-mapping')}
                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-amber-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                    >
                        <SquareArrowOutUpRight className="w-4 h-4" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-2 mt-1">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-amber-800 uppercase tracking-wide">
                                Total Stalls
                            </p>
                            <p className="text-lg font-bold text-amber-900 mt-0.5">
                                {stats.occupied + stats.available}
                            </p>
                            <p className="text-xs text-amber-700 mt-0.5">
                                Total capacity
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 3: Revenue */}
                <div className="relative bg-green-100/60 border border-green-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-green-400/60 hover:bg-green-200/70 overflow-hidden group">
                    {/* Accent Bar */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-600"></div>

                    {/* Background Icon */}
                    <DollarSign className="absolute top-6 -right-2 w-20 h-20 text-green-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                    <Link
                        href={route('market-supervisor.payment-reports.index')}
                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-green-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                    >
                        <SquareArrowOutUpRight className="w-4 h-4" />
                    </Link>

                    <div className="relative z-10 flex items-start space-x-2 mt-1">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-green-800 uppercase tracking-wide">
                                Revenue
                            </p>
                            <p className="text-lg font-bold text-green-900 mt-0.5">
                                ${stats.revenue.toLocaleString()}
                            </p>

                            <div className="mt-2">
                                <select
                                    value={selectedEstablishment}
                                    onChange={(e) =>
                                        setSelectedEstablishment(e.target.value)
                                    }
                                    className="w-full text-xs px-2 py-1 rounded border border-green-300/50 bg-white/80 text-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
