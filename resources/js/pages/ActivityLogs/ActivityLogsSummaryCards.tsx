import {
    FileText,
    KeyRound,
    Layers,
    ShieldAlert,
} from 'lucide-react';
import React from 'react';

interface ActivityLogsSummaryCardsProps {
    totalCount: number;
    criticalCount: number;
    authCount: number;
    entityCount?: number;
    activeQuickFilter?: string;
    onSelectFilterCard?: (filterType: string) => void;
}

export const ActivityLogsSummaryCards: React.FC<
    ActivityLogsSummaryCardsProps
> = ({
    totalCount,
    criticalCount,
    authCount,
    entityCount = 0,
    activeQuickFilter = 'all',
    onSelectFilterCard,
}) => {
    const cards = [
        {
            id: 'all',
            label: 'Total Logs',
            count: totalCount,
            icon: FileText,
            theme: {
                active: 'border-blue-500 bg-blue-50/90 dark:bg-blue-950/50 ring-2 ring-blue-500/30 shadow-xs',
                inactive:
                    'border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-[#131824] hover:border-blue-300 dark:hover:border-blue-700 hover:bg-white dark:hover:bg-[#161B26]',
                iconBg: 'bg-blue-100/90 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800',
                text: 'text-slate-900 dark:text-slate-100',
                badge: 'bg-blue-100/80 dark:bg-blue-950/70 text-blue-800 dark:text-blue-200 border-blue-300/80 dark:border-blue-800/80',
            },
            badgeText: 'All trails',
        },
        {
            id: 'auth',
            label: 'Security',
            count: authCount,
            icon: KeyRound,
            theme: {
                active: 'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/50 ring-2 ring-emerald-500/30 shadow-xs',
                inactive:
                    'border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-[#131824] hover:border-emerald-300 dark:hover:border-emerald-700 hover:bg-white dark:hover:bg-[#161B26]',
                iconBg: 'bg-emerald-100/90 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800',
                text: 'text-slate-900 dark:text-slate-100',
                badge: 'bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border-emerald-300/80 dark:border-emerald-800/80',
            },
            badgeText: 'Auth events',
        },
        {
            id: 'critical',
            label: 'Alerts',
            count: criticalCount,
            icon: ShieldAlert,
            theme: {
                active: 'border-rose-500 bg-rose-50/90 dark:bg-rose-950/50 ring-2 ring-rose-500/30 shadow-xs',
                inactive:
                    'border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-[#131824] hover:border-rose-300 dark:hover:border-rose-700 hover:bg-white dark:hover:bg-[#161B26]',
                iconBg: 'bg-rose-100/90 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800',
                text: 'text-slate-900 dark:text-slate-100',
                badge: 'bg-rose-100/80 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 border-rose-300/80 dark:border-rose-800/80',
            },
            badgeText:
                criticalCount > 0
                    ? `${criticalCount} high alerts`
                    : 'Zero alerts',
            badgePulse: criticalCount > 0,
        },
        {
            id: 'mutations',
            label: 'Mutations',
            count: entityCount,
            icon: Layers,
            theme: {
                active: 'border-indigo-500 bg-indigo-50/90 dark:bg-indigo-950/50 ring-2 ring-indigo-500/30 shadow-xs',
                inactive:
                    'border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-[#131824] hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-white dark:hover:bg-[#161B26]',
                iconBg: 'bg-indigo-100/90 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800',
                text: 'text-slate-900 dark:text-slate-100',
                badge: 'bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-200 border-indigo-300/80 dark:border-indigo-800/80',
            },
            badgeText: 'Creations/Edits',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2 p-2 sm:p-2.5">
            {cards.map((card) => {
                const IconComponent = card.icon;
                const isSelected = activeQuickFilter === card.id;

                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() =>
                            onSelectFilterCard && onSelectFilterCard(card.id)
                        }
                        className={`group relative flex flex-col justify-between p-2 sm:p-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer shadow-2xs ${
                            isSelected ? card.theme.active : card.theme.inactive
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-slate-400 truncate">
                                {card.label}
                            </span>
                            <div
                                className={`p-1 sm:p-1.5 rounded-lg transition-transform group-hover:scale-105 flex-shrink-0 ${card.theme.iconBg}`}
                            >
                                <IconComponent className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            </div>
                        </div>

                        <div className="mt-1 flex items-baseline justify-between gap-1 flex-wrap">
                            <span
                                className={`text-base sm:text-lg font-bold tracking-tight ${card.theme.text}`}
                            >
                                {card.count.toLocaleString()}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[8px] sm:text-[9px] font-semibold border truncate max-w-full ${card.theme.badge}`}
                            >
                                {card.badgePulse && (
                                    <span className="w-1 h-1 rounded-full bg-rose-500 animate-pulse flex-shrink-0" />
                                )}
                                <span className="truncate">{card.badgeText}</span>
                            </span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
};
