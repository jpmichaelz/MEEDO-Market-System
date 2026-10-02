import { AlertTriangle, CheckCircle2, Star, Users } from 'lucide-react';
import React from 'react';

import type { VendorPaymentRow } from './payment_types';

interface PaymentSummaryCardsProps {
    vendors: VendorPaymentRow[];
    activeRatingFilter: string;
    onSelectRatingFilter: (rating: string) => void;
}

export const PaymentSummaryCards: React.FC<PaymentSummaryCardsProps> = ({
    vendors,
    activeRatingFilter,
    onSelectRatingFilter,
}) => {
    const totalCount = vendors.length;

    const goodCount = vendors.filter((v) => v.payer_rating === 'good').length;

    const badCount = vendors.filter((v) => v.payer_rating === 'bad').length;

    const neutralCount = vendors.filter(
        (v) => v.payer_rating === 'neutral',
    ).length;

    const cards = [
        {
            id: 'all',
            label: 'Total Vendors',
            count: totalCount,
            icon: Users,
            filterValue: '',
            bgColor:
                'bg-blue-300/20 hover:bg-blue-300/35 dark:bg-blue-950/40 dark:hover:bg-blue-900/40',
            borderColor: 'border-blue-300/70 dark:border-blue-700/60',
            activeBg: 'bg-blue-300/40 dark:bg-blue-900/50',
            activeBorder:
                'border-blue-600 ring-2 ring-blue-500/30 dark:border-blue-400',
            textColor: 'text-blue-950 dark:text-blue-200',
            labelColor: 'text-blue-900 dark:text-blue-300',
            iconColor: 'text-blue-700 dark:text-blue-300',
            activeBadge:
                'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 shadow-xs',
            badgeText: 'All active payers',
        },
        {
            id: 'good',
            label: 'Good Standing',
            count: goodCount,
            icon: CheckCircle2,
            filterValue: 'good',
            bgColor:
                'bg-emerald-300/20 hover:bg-emerald-300/35 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40',
            borderColor: 'border-emerald-300/70 dark:border-emerald-700/60',
            activeBg: 'bg-emerald-300/40 dark:bg-emerald-900/50',
            activeBorder:
                'border-emerald-600 ring-2 ring-emerald-500/30 dark:border-emerald-400',
            textColor: 'text-emerald-950 dark:text-emerald-200',
            labelColor: 'text-emerald-900 dark:text-emerald-300',
            iconColor: 'text-emerald-700 dark:text-emerald-300',
            activeBadge:
                'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 shadow-xs',
            badgeText: 'On-time payments',
        },
        {
            id: 'bad',
            label: 'Needs Attention',
            count: badCount,
            icon: AlertTriangle,
            filterValue: 'bad',
            bgColor:
                'bg-rose-300/20 hover:bg-rose-300/35 dark:bg-rose-950/40 dark:hover:bg-rose-900/40',
            borderColor: 'border-rose-300/70 dark:border-rose-700/60',
            activeBg: 'bg-rose-300/40 dark:bg-rose-900/50',
            activeBorder:
                'border-rose-600 ring-2 ring-rose-500/30 dark:border-rose-400',
            textColor: 'text-rose-950 dark:text-rose-200',
            labelColor: 'text-rose-900 dark:text-rose-300',
            iconColor: 'text-rose-700 dark:text-rose-300',
            activeBadge:
                'bg-rose-600 text-white border-rose-600 dark:bg-rose-500 shadow-xs',
            badgeText: badCount > 0 ? 'Follow-up required' : 'All up to date',
            badgePulse: badCount > 0,
        },
        {
            id: 'neutral',
            label: 'Regular / Neutral',
            count: neutralCount,
            icon: Star,
            filterValue: 'neutral',
            bgColor:
                'bg-slate-300/20 hover:bg-slate-300/35 dark:bg-slate-800/40 dark:hover:bg-slate-800/60',
            borderColor: 'border-slate-300/80 dark:border-slate-700/60',
            activeBg: 'bg-slate-300/40 dark:bg-slate-800/80',
            activeBorder:
                'border-slate-600 ring-2 ring-slate-500/30 dark:border-slate-400',
            textColor: 'text-slate-950 dark:text-slate-200',
            labelColor: 'text-slate-800 dark:text-slate-300',
            iconColor: 'text-slate-700 dark:text-slate-300',
            activeBadge:
                'bg-slate-700 text-white border-slate-700 dark:bg-slate-600 shadow-xs',
            badgeText: 'Standard record',
        },
    ];

    return (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 gap-2 md:gap-2.5 px-2.5 sm:px-3 py-2 sm:py-2.5">
            {cards.map((card) => {
                const IconComponent = card.icon;
                const isActive = activeRatingFilter === card.filterValue;

                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectRatingFilter(card.filterValue)}
                        className={`group relative flex flex-col justify-between p-2 sm:p-2.5 md:p-2.5 rounded-lg border-2 shadow-xs hover:shadow-md sm:shadow-[0_2px_8px_rgba(0,0,0,0.06)] sm:hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.25)] dark:hover:shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:-translate-y-0.5 transition-all duration-200 text-left cursor-pointer ${
                            isActive
                                ? `${card.activeBg} ${card.activeBorder}`
                                : `${card.bgColor} ${card.borderColor}`
                        }`}
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span
                                className={`text-[10px] sm:text-[11px] font-bold tracking-wide uppercase truncate ${card.labelColor}`}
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
                                className={`text-base sm:text-lg md:text-lg font-bold tracking-tight ${card.textColor}`}
                            >
                                {card.count}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border truncate ${
                                    isActive
                                        ? card.activeBadge
                                        : `${card.labelColor} bg-white/75 dark:bg-slate-900/60 border-current/25`
                                }`}
                            >
                                {card.badgePulse && (
                                    <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                                    </span>
                                )}
                                <span className="truncate">
                                    {card.badgeText}
                                </span>
                            </span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
};
