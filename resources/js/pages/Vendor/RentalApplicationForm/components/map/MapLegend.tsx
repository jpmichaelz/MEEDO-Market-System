import { STALL_STATUS } from '../../types';

export default function MapLegend() {
    const legendItems = [
        {
            status: 'available',
            label: 'Available',
            image: STALL_STATUS.available,
            color: 'bg-green-500',
        },
        {
            status: 'occupied',
            label: 'Occupied',
            image: STALL_STATUS.occupied,
            color: 'bg-red-500',
        },
        {
            status: 'missed_payments',
            label: 'Missed Payments',
            image: STALL_STATUS.missed_payments,
            color: 'bg-amber-500',
        },
        {
            status: 'maintenance',
            label: 'Maintenance',
            image: STALL_STATUS.under_maintenance,
            color: 'bg-gray-500',
        },
    ];

    return (
        <div className="space-y-2 w-full">
            {/* Header */}
            <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <h3 className="text-xs font-semibold text-gray-800 dark:text-gray-200 uppercase tracking-wider">
                    Legend
                </h3>
            </div>

            {/* Items */}
            <div className="space-y-1.5">
                {legendItems.map(({ status, label, image, color }) => {
                    const bgMap: Record<string, string> = {
                        available:
                            'bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 cursor-pointer',
                        reserved:
                            'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 cursor-pointer',
                        occupied:
                            'bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/30 cursor-pointer',
                        missed_payments:
                            'bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 cursor-pointer',
                        maintenance:
                            'bg-gray-50 dark:bg-gray-900/20 hover:bg-gray-100 dark:hover:bg-gray-900/30 cursor-pointer',
                    };

                    return (
                        <div
                            key={status}
                            className={`flex items-center gap-2 p-1.5 rounded-md transition hover:scale-[1.01] ${bgMap[status]}`}
                        >
                            {/* Smaller SVG/Icon */}
                            <div className="relative">
                                <div
                                    className="w-12 h-12 object-contain transition-transform duration-200 group-hover:scale-110 bg-cover bg-center bg-no-repeat"
                                    style={{ backgroundImage: `url(${image})` }}
                                    title={label}
                                />
                            </div>

                            {/* Color + Label */}
                            <div className="flex items-center gap-1.5">
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${color}`}
                                />
                                <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
                                    {label}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
