import { AlertCircle, CheckCircle2, Clock, FileText } from 'lucide-react';
import React from 'react';

import { SUMMARY_CARD_THEMES } from '@/consts/color';
import type { RentalApplication } from './types';

interface RentalApplicationSummaryCardsProps {
    applications: RentalApplication[];
    activeStatusFilter: string;
    onSelectStatusFilter: (status: string) => void;
}

export const RentalApplicationSummaryCards: React.FC<
    RentalApplicationSummaryCardsProps
> = ({ applications, activeStatusFilter, onSelectStatusFilter }) => {
    const totalCount = applications.length;

    const pendingCount = applications.filter(
        (app) => app.application_status === 'pending',
    ).length;

    const approvedCount = applications.filter(
        (app) => app.application_status === 'approved',
    ).length;

    const underReviewCount = applications.filter(
        (app) =>
            app.application_status === 'under_review' ||
            app.application_status === 'draft',
    ).length;

    interface CardItem {
        id: string;
        label: string;
        count: number;
        icon: React.ElementType;
        filterValue: string;
        badgeText: string;
        badgePulse?: boolean;
        bgColor: string;
        borderColor: string;
        activeBorder: string;
        textColor: string;
        iconColor: string;
    }

    const cards: CardItem[] = [
        {
            id: 'all',
            label: 'Total Applications',
            count: totalCount,
            icon: FileText,
            filterValue: '',
            ...SUMMARY_CARD_THEMES.blue,
            badgeText: 'All submissions',
        },
        {
            id: 'pending',
            label: 'Pending Review',
            count: pendingCount,
            icon: AlertCircle,
            filterValue: 'pending',
            ...SUMMARY_CARD_THEMES.amber,
            badgeText: pendingCount > 0 ? 'Requires action' : 'All clear',
            badgePulse: pendingCount > 0,
        },
        {
            id: 'approved',
            label: 'Approved Applications',
            count: approvedCount,
            icon: CheckCircle2,
            filterValue: 'approved',
            ...SUMMARY_CARD_THEMES.emerald,
            badgeText: 'Stalls assigned',
        },
        {
            id: 'under_review',
            label: 'Draft / In-Progress',
            count: underReviewCount,
            icon: Clock,
            filterValue: 'under_review',
            ...SUMMARY_CARD_THEMES.indigo,
            badgeText: 'Draft applications',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 px-4 py-3">
            {cards.map((card) => {
                const IconComponent = card.icon;
                const isActive = activeStatusFilter === card.filterValue;

                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectStatusFilter(card.filterValue)}
                        className={`group relative flex flex-col justify-between p-3 rounded-xl border transition-all duration-200 text-left ${card.bgColor} ${
                            isActive ? card.activeBorder : card.borderColor
                        }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
                                {card.label}
                            </span>
                            <div
                                className={`p-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 shadow-sm ${card.iconColor}`}
                            >
                                <IconComponent className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-2 flex items-baseline justify-between">
                            <span
                                className={`text-2xl font-bold tracking-tight ${card.textColor}`}
                            >
                                {card.count}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                                    isActive
                                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                        : 'bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 border-slate-200/60 dark:border-slate-800'
                                }`}
                            >
                                {card.badgePulse && (
                                    <span className="relative flex h-1.5 w-1.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                                    </span>
                                )}
                                {card.badgeText}
                            </span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
};
