import { AlertCircle, Archive, CheckCircle2, ShieldAlert, Store } from 'lucide-react';
import React from 'react';
import type { TerminationMetrics } from './types';

interface TerminationSummaryCardsProps {
    metrics: TerminationMetrics;
    activeTab: 'pending' | 'active' | 'terminated';
    onSelectTab: (tab: 'pending' | 'active' | 'terminated') => void;
}

export const TerminationSummaryCards: React.FC<TerminationSummaryCardsProps> = ({
    metrics,
    activeTab,
    onSelectTab,
}) => {
    const cards = [
        {
            id: 'pending' as const,
            label: 'Pending Requests',
            count: metrics.pending_count,
            icon: ShieldAlert,
            bgColor: 'bg-amber-500/10 hover:bg-amber-500/15 dark:bg-amber-950/40 dark:hover:bg-amber-900/40',
            borderColor: 'border-amber-500/30 dark:border-amber-700/60',
            activeBorder: 'border-amber-600 ring-2 ring-amber-500/30 dark:border-amber-400 bg-amber-500/15 dark:bg-amber-950/60',
            textColor: 'text-amber-900 dark:text-amber-200',
            iconColor: 'text-amber-600 dark:text-amber-400',
            activeBadge: 'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:text-white shadow-xs',
            badgeText: metrics.pending_count > 0 ? 'Action required' : 'All reviewed',
            badgePulse: metrics.pending_count > 0,
        },
        {
            id: 'active' as const,
            label: 'Active Leases',
            count: metrics.active_count,
            icon: Store,
            bgColor: 'bg-blue-500/10 hover:bg-blue-500/15 dark:bg-blue-950/40 dark:hover:bg-blue-900/40',
            borderColor: 'border-blue-500/30 dark:border-blue-700/60',
            activeBorder: 'border-blue-600 ring-2 ring-blue-500/30 dark:border-blue-400 bg-blue-500/15 dark:bg-blue-950/60',
            textColor: 'text-blue-900 dark:text-blue-200',
            iconColor: 'text-blue-600 dark:text-blue-400',
            activeBadge: 'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 dark:text-white shadow-xs',
            badgeText: 'Active tenancies',
            badgePulse: false,
        },
        {
            id: 'terminated' as const,
            label: 'Terminated Archive',
            count: metrics.terminated_count,
            icon: Archive,
            bgColor: 'bg-slate-500/10 hover:bg-slate-500/15 dark:bg-slate-800/40 dark:hover:bg-slate-800/60',
            borderColor: 'border-slate-300 dark:border-slate-700',
            activeBorder: 'border-slate-600 ring-2 ring-slate-500/30 dark:border-slate-400 bg-slate-500/15 dark:bg-slate-800/80',
            textColor: 'text-slate-900 dark:text-slate-200',
            iconColor: 'text-slate-600 dark:text-slate-400',
            activeBadge: 'bg-slate-700 text-white border-slate-700 dark:bg-slate-600 dark:text-white shadow-xs',
            badgeText: 'Closed contracts',
            badgePulse: false,
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3">
            {cards.map((card) => {
                const IconComponent = card.icon;
                const isActive = activeTab === card.id;

                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectTab(card.id)}
                        className={`group relative flex flex-col justify-between p-3 sm:p-3.5 rounded-xl border transition-all duration-200 text-left cursor-pointer ${card.bgColor} ${
                            isActive ? card.activeBorder : card.borderColor
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className={`text-[10px] sm:text-[11px] font-bold tracking-wider uppercase truncate ${card.textColor}`}>
                                {card.label}
                            </span>
                            <div className={`p-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 shadow-xs shrink-0 ${card.iconColor}`}>
                                <IconComponent className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-2 flex items-baseline justify-between gap-1">
                            <span className={`text-xl sm:text-2xl font-extrabold tracking-tight ${card.textColor}`}>
                                {card.count}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border truncate ${
                                    isActive
                                        ? card.activeBadge
                                        : `${card.textColor} bg-white/75 dark:bg-slate-900/60 border-current/20`
                                }`}
                            >
                                {card.badgePulse && (
                                    <span className="relative flex h-1.5 w-1.5 shrink-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                                    </span>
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
