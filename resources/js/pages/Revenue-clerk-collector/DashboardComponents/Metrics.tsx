import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle,
    Clock,
    Download,
    SquareArrowOutUpRight,
} from 'lucide-react';
import { route } from 'ziggy-js';
import { PesoSign } from '@/components/CurrencyIcon';

interface DashboardStats {
    totalRevenue: number;
    paidPayments: number;
    partialPayments: number;
    overduePayments: number;
}

interface MetricsProps {
    stats: DashboardStats;
    onExportCSV: () => void;
}

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

export default function Metrics({ stats, onExportCSV }: MetricsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {/* Card 1: Total Revenue */}
            <div className="relative bg-green-100/60 border border-green-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-green-400/60 hover:bg-green-200/70 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-green-600" />
                <PesoSign className="absolute top-6 -right-2 w-20 h-20 text-green-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                <button
                    onClick={onExportCSV}
                    className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-green-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                >
                    <Download className="w-4 h-4" />
                </button>

                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-green-800 uppercase tracking-wide">
                            Total Revenue
                        </p>
                        <p className="text-lg font-bold text-green-900 mt-0.5">
                            {formatPHP(stats.totalRevenue)}
                        </p>
                        <p className="text-xs text-green-700 mt-0.5">
                            This period
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 2: Paid Payments */}
            <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-blue-400/60 hover:bg-blue-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                <CheckCircle className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                <Link
                    href={route('rcc.payment-transaction.index')}
                    className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-blue-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">
                            Paid
                        </p>
                        <p className="text-lg font-bold text-blue-900 mt-0.5">
                            {stats.paidPayments}
                        </p>
                        <p className="text-xs text-blue-700 mt-0.5">
                            Payments
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3: Partial Payments */}
            <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-amber-400/60 hover:bg-amber-200/80 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-600" />
                <Clock className="absolute top-6 -right-2 w-20 h-20 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                <Link
                    href={route('rcc.payments-history.index')}
                    className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-amber-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-amber-800 uppercase tracking-wide">
                            Partial
                        </p>
                        <p className="text-lg font-bold text-amber-900 mt-0.5">
                            {stats.partialPayments}
                        </p>
                        <p className="text-xs text-amber-700 mt-0.5">
                            Pending
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 4: Overdue */}
            <div className="relative bg-red-100/70 border border-red-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-red-400/60 hover:bg-red-200/80 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-red-600" />
                <AlertTriangle className="absolute top-6 -right-2 w-20 h-20 text-red-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                <Link
                    href={route('rcc.payments-history.index', {
                        status: 'overdue',
                    })}
                    className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-red-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                >
                    <SquareArrowOutUpRight className="w-4 h-4" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 mt-1">
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-red-800 uppercase tracking-wide">
                            Overdue
                        </p>
                        <p className="text-lg font-bold text-red-900 mt-0.5">
                            {stats.overduePayments}
                        </p>
                        <p className="text-xs text-red-700 mt-0.5">
                            Need attention
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
