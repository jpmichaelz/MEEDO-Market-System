import { Building, CheckCircle, Clock } from 'lucide-react';

interface OccupancyMetricsProps {
    totalStalls: number;
    occupiedStallsCount: number;
    vacantStallsCount: number;
    occupancyRate: number;
}

export function OccupancyMetrics({
    totalStalls,
    occupiedStallsCount,
    vacantStallsCount,
    occupancyRate,
}: OccupancyMetricsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {/* Card 1: Total Stalls */}
            <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-amber-400/60 hover:bg-amber-200/80 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>
                <Building className="absolute top-6 -right-2 w-20 h-20 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-amber-800 uppercase tracking-wide">
                            Total Stalls
                        </p>
                        <p className="text-lg font-bold text-amber-900 mt-0.5">
                            {totalStalls}
                        </p>
                        <p className="text-xs text-amber-700 mt-0.5">
                            System Configured
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 2: Occupied Stalls */}
            <div className="relative bg-emerald-100/60 border border-emerald-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-emerald-400/60 hover:bg-emerald-200/70 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600"></div>
                <CheckCircle className="absolute top-6 -right-2 w-20 h-20 text-emerald-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-emerald-800 uppercase tracking-wide">
                            Occupied Stalls
                        </p>
                        <p className="text-lg font-bold text-emerald-900 mt-0.5">
                            {occupiedStallsCount}
                        </p>
                        <p className="text-xs text-emerald-700 mt-0.5">
                            Active Vendors
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3: Vacant Stalls */}
            <div className="relative bg-slate-100/70 border border-slate-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-slate-400/60 hover:bg-slate-200/80 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-slate-600"></div>
                <Clock className="absolute top-6 -right-2 w-20 h-20 text-slate-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-800 uppercase tracking-wide">
                            Vacant Stalls
                        </p>
                        <p className="text-lg font-bold text-slate-900 mt-0.5">
                            {vacantStallsCount}
                        </p>
                        <p className="text-xs text-slate-700 mt-0.5">
                            Available for rent
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 4: Occupancy Rate */}
            <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-blue-400/60 hover:bg-blue-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                <Building className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">
                            Occupancy Rate
                        </p>
                        <p className="text-lg font-bold text-blue-900 mt-0.5">
                            {occupancyRate}%
                        </p>
                        <p className="text-xs text-blue-700 mt-0.5">
                            Percentage Occupied
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
