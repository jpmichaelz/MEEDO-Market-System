import { FileText, ShieldAlert, UserCheck } from 'lucide-react';
import React from 'react';

interface ActivityLogsSummaryCardsProps {
    totalCount: number;
    criticalCount: number;
    authCount: number;
}

export const ActivityLogsSummaryCards: React.FC<
    ActivityLogsSummaryCardsProps
> = ({ totalCount, criticalCount, authCount }) => {
    const cards = [
        {
            id: 'all',
            label: 'Total Audit Logs',
            count: totalCount,
            icon: FileText,
            bgColor:
                'bg-blue-100/70 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/50',
            borderColor: 'border-blue-300/80 dark:border-blue-700/80',
            textColor: 'text-blue-800 dark:text-blue-300',
            iconColor: 'text-blue-700 dark:text-blue-300',
            badgeText: 'All system trails',
        },
        {
            id: 'critical',
            label: 'Critical / High Alert',
            count: criticalCount,
            icon: ShieldAlert,
            bgColor:
                'bg-rose-100/70 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50',
            borderColor: 'border-rose-300/80 dark:border-rose-700/80',
            textColor: 'text-rose-800 dark:text-rose-300',
            iconColor: 'text-rose-700 dark:text-rose-300',
            badgeText:
                criticalCount > 0
                    ? 'Requires attention'
                    : 'No critical alerts',
            badgePulse: criticalCount > 0,
        },
        {
            id: 'auth',
            label: 'Security & Access',
            count: authCount,
            icon: UserCheck,
            bgColor:
                'bg-emerald-100/70 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50',
            borderColor: 'border-emerald-300/80 dark:border-emerald-700/80',
            textColor: 'text-emerald-800 dark:text-emerald-300',
            iconColor: 'text-emerald-700 dark:text-emerald-300',
            badgeText: 'Authentication events',
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5">
            {cards.map((card) => {
                const IconComponent = card.icon;

                return (
                    <div
                        key={card.id}
                        className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 transition-all duration-200 text-left ${card.bgColor} ${card.borderColor}`}
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span
                                className={`text-[10px] sm:text-[11px] font-medium tracking-wide uppercase truncate ${card.textColor}`}
                            >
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
                                className={`text-base sm:text-lg font-medium tracking-tight ${card.textColor}`}
                            >
                                {card.count}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-medium border truncate ${card.textColor} bg-white/75 dark:bg-slate-900/60 border-current/25`}
                            >
                                {card.badgePulse && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                )}
                                {card.badgeText}
                            </span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
