import { Building, CheckCircle, Clock, PhilippinePeso } from 'lucide-react';
import { formatPHP } from '../utils';

interface PaymentMetricsProps {
    totalRevenue: number;
    totalCompleted: number;
    totalPending: number;
    occupancyRate: number;
}

export function PaymentMetrics({
    totalRevenue,
    totalCompleted,
    totalPending,
    occupancyRate,
}: PaymentMetricsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {/* Card 1: Total Revenue */}
            <div className="relative bg-green-100/60 border border-green-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-green-400/60 hover:bg-green-200/70 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-green-600"></div>
                <PhilippinePeso className="absolute top-6 -right-2 w-20 h-20 text-green-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-green-800 uppercase tracking-wide">
                            Total Revenue
                        </p>
                        <p className="text-lg font-bold text-green-900 mt-0.5">
                            {formatPHP(totalRevenue)}
                        </p>
                        <p className="text-xs text-green-700 mt-0.5">
                            Active Period
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 2: Paid Transactions */}
            <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-blue-400/60 hover:bg-blue-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                <CheckCircle className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">
                            Paid Transactions
                        </p>
                        <p className="text-lg font-bold text-blue-900 mt-0.5">
                            {totalCompleted}
                        </p>
                        <p className="text-xs text-blue-700 mt-0.5">
                            Completed Collections
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3: Partial Payments */}
            <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-amber-400/60 hover:bg-amber-200/80 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>
                <Clock className="absolute top-6 -right-2 w-20 h-20 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-amber-800 uppercase tracking-wide">
                            Partial Payments
                        </p>
                        <p className="text-lg font-bold text-amber-900 mt-0.5">
                            {totalPending}
                        </p>
                        <p className="text-xs text-amber-700 mt-0.5">
                            Outstanding Balances
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 4: Occupancy Rate */}
            <div className="relative bg-violet-100/60 border border-violet-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-violet-400/60 hover:bg-violet-200/70 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-violet-600"></div>
                <Building className="absolute top-6 -right-2 w-20 h-20 text-violet-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />
                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-violet-800 uppercase tracking-wide">
                            Occupancy Rate
                        </p>
                        <p className="text-lg font-bold text-violet-900 mt-0.5">
                            {occupancyRate}%
                        </p>
                        <p className="text-xs text-violet-700 mt-0.5">
                            Active Stall Rentals
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
