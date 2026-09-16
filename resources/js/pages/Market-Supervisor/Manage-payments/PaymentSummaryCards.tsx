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
                'bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50',
            borderColor: 'border-blue-200 dark:border-blue-800/60',
            activeBorder:
                'border-blue-600 ring-2 ring-blue-500/30 dark:border-blue-400',
            textColor: 'text-blue-900 dark:text-blue-200',
            iconColor: 'text-blue-700 dark:text-blue-300',
            badgeText: 'All active payers',
        },
        {
            id: 'good',
            label: 'Good Standing',
            count: goodCount,
            icon: CheckCircle2,
            filterValue: 'good',
            bgColor:
                'bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50',
            borderColor: 'border-emerald-200 dark:border-emerald-800/60',
            activeBorder:
                'border-emerald-600 ring-2 ring-emerald-500/30 dark:border-emerald-400',
            textColor: 'text-emerald-900 dark:text-emerald-200',
            iconColor: 'text-emerald-700 dark:text-emerald-300',
            badgeText: 'On-time payments',
        },
        {
            id: 'bad',
            label: 'Needs Attention',
            count: badCount,
            icon: AlertTriangle,
            filterValue: 'bad',
            bgColor:
                'bg-rose-50/80 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50',
            borderColor: 'border-rose-200 dark:border-rose-800/60',
            activeBorder:
                'border-rose-600 ring-2 ring-rose-500/30 dark:border-rose-400',
            textColor: 'text-rose-900 dark:text-rose-200',
            iconColor: 'text-rose-700 dark:text-rose-300',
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
                'bg-slate-50/80 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/50',
            borderColor: 'border-slate-200 dark:border-slate-800/60',
            activeBorder:
                'border-slate-600 ring-2 ring-slate-500/30 dark:border-slate-400',
            textColor: 'text-slate-900 dark:text-slate-200',
            iconColor: 'text-slate-700 dark:text-slate-300',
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
                        className={`group relative flex flex-col justify-between p-2 sm:p-2.5 md:p-2.5 rounded-lg border transition-all duration-200 text-left ${card.bgColor} ${
                            isActive ? card.activeBorder : card.borderColor
                        }`}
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
                                {card.count}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-medium border truncate ${
                                    isActive
                                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                        : 'bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 border-slate-200/60 dark:border-slate-800'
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
