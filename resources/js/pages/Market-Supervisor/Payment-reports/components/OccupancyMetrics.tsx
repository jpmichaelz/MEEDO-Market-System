import { Building, CheckCircle, Clock } from 'lucide-react';
import { SUMMARY_CARD_THEMES } from '@/consts/color';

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
    const cards = [
        {
            label: 'Total Stalls',
            value: totalStalls,
            subtext: 'System Configured',
            icon: Building,
            ...SUMMARY_CARD_THEMES.amber,
        },
        {
            label: 'Occupied Stalls',
            value: occupiedStallsCount,
            subtext: 'Active Vendors',
            icon: CheckCircle,
            ...SUMMARY_CARD_THEMES.emerald,
        },
        {
            label: 'Vacant Stalls',
            value: vacantStallsCount,
            subtext: 'Available for Rent',
            icon: Clock,
            ...SUMMARY_CARD_THEMES.rose,
        },
        {
            label: 'Occupancy Rate',
            value: `${occupancyRate}%`,
            subtext: 'Capacity Utilization',
            icon: Building,
            ...SUMMARY_CARD_THEMES.blue,
        },
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-2 md:gap-2.5">
            {cards.map((card, idx) => {
                const IconComponent = card.icon;
                return (
                    <div
                        key={idx}
                        className={`flex flex-col justify-between p-2 sm:p-2.5 md:p-2.5 rounded-lg border transition-all duration-200 text-left ${card.bgColor} ${card.borderColor}`}
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400 truncate">
                                {card.label}
                            </span>
                            <div
                                className={`p-1 rounded-md bg-white/80 dark:bg-slate-900/80 shadow-xs flex-shrink-0 ${card.iconColor}`}
                            >
                                <IconComponent className="h-3.5 w-3.5" />
                            </div>
                        </div>

                        <div className="mt-1 flex items-baseline justify-between gap-1">
                            <span
                                className={`text-base sm:text-lg md:text-lg font-bold tracking-tight ${card.textColor}`}
                            >
                                {card.value}
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                                {card.subtext}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
