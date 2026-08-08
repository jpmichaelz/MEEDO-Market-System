import { Building, CheckCircle, Clock, PhilippinePeso } from 'lucide-react';
import { SUMMARY_CARD_THEMES } from '@/consts/color';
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
    const cards = [
        {
            label: 'Total Revenue',
            value: formatPHP(totalRevenue),
            subtext: 'Active Period Collections',
            icon: PhilippinePeso,
            ...SUMMARY_CARD_THEMES.emerald,
        },
        {
            label: 'Paid Transactions',
            value: totalCompleted,
            subtext: 'Completed Payments',
            icon: CheckCircle,
            ...SUMMARY_CARD_THEMES.blue,
        },
        {
            label: 'Partial Payments',
            value: totalPending,
            subtext: 'Outstanding Balances',
            icon: Clock,
            ...SUMMARY_CARD_THEMES.amber,
        },
        {
            label: 'Occupancy Rate',
            value: `${occupancyRate}%`,
            subtext: 'Active Stall Capacity',
            icon: Building,
            ...SUMMARY_CARD_THEMES.indigo,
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
