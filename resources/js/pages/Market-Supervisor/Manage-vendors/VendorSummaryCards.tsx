import { AlertCircle, CheckCircle2, RotateCcw, Users } from 'lucide-react';
import React from 'react';

import type { vendor } from './type';

interface VendorSummaryCardsProps {
    vendors: vendor[];
    activeStatusFilter: string;
    onSelectStatusFilter: (status: string) => void;
}

export const VendorSummaryCards: React.FC<VendorSummaryCardsProps> = ({
    vendors,
    activeStatusFilter,
    onSelectStatusFilter,
}) => {
    // Count vendors strictly by approval status categories
    const approvedCount = vendors.filter(
        (v) => (v.vendor?.approval_status || v.approval_status) === 'approved',
    ).length;

    const pendingCount = vendors.filter((v) => {
        const s = (
            v.vendor?.approval_status ||
            v.approval_status ||
            'pending'
        ).toLowerCase();
        return (
            s === 'pending' ||
            s === 'pending_profile_review' ||
            s === 'pending_loi_review'
        );
    }).length;

    const rejectedCount = vendors.filter((v) => {
        const s = (
            v.vendor?.approval_status ||
            v.approval_status ||
            ''
        ).toLowerCase();
        return (
            s === 'rejected' ||
            s === 'loi_revision_required' ||
            s === 'profile_changes_required'
        );
    }).length;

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
        activeBadge: string;
    }

    const cards: CardItem[] = [
        {
            id: 'pending',
            label: 'Pending Approval',
            count: pendingCount,
            icon: AlertCircle,
            filterValue: 'pending',
            bgColor:
                'bg-amber-300/35 hover:bg-amber-300/50 dark:bg-amber-950/50 dark:hover:bg-amber-900/50',
            borderColor: 'border-amber-400 dark:border-amber-700/80',
            activeBorder:
                'border-amber-600 ring-2 ring-amber-500/30 bg-amber-300/55 dark:border-amber-400 dark:bg-amber-900/60',
            textColor: 'text-amber-900 dark:text-amber-300',
            iconColor: 'text-amber-800 dark:text-amber-300',
            activeBadge:
                'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:text-white shadow-xs',
            badgeText: pendingCount > 0 ? 'Action required' : 'All reviewed',
            badgePulse: pendingCount > 0,
        },
        {
            id: 'approved',
            label: 'Approved Vendors',
            count: approvedCount,
            icon: CheckCircle2,
            filterValue: 'approved',
            bgColor:
                'bg-emerald-300/35 hover:bg-emerald-300/50 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50',
            borderColor: 'border-emerald-400 dark:border-emerald-700/80',
            activeBorder:
                'border-emerald-600 ring-2 ring-emerald-500/30 bg-emerald-300/55 dark:border-emerald-400 dark:bg-emerald-900/60',
            textColor: 'text-emerald-900 dark:text-emerald-300',
            iconColor: 'text-emerald-800 dark:text-emerald-300',
            activeBadge:
                'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-white shadow-xs',
            badgeText: 'Active stalls',
        },
        {
            id: 'rejected',
            label: 'Revision Required',
            count: rejectedCount,
            icon: RotateCcw,
            filterValue: 'rejected',
            bgColor:
                'bg-amber-300/25 hover:bg-amber-300/40 dark:bg-amber-950/40 dark:hover:bg-amber-900/40',
            borderColor: 'border-amber-400 dark:border-amber-700/80',
            activeBorder:
                'border-amber-600 ring-2 ring-amber-500/30 bg-amber-300/50 dark:border-amber-400 dark:bg-amber-900/50',
            textColor: 'text-amber-900 dark:text-amber-300',
            iconColor: 'text-amber-800 dark:text-amber-300',
            activeBadge:
                'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:text-white shadow-xs',
            badgeText: 'Awaiting resubmission',
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5">
            {cards.map((card) => {
                const IconComponent = card.icon;
                const isActive = activeStatusFilter === card.filterValue;

                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectStatusFilter(card.filterValue)}
                        className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 transition-all duration-200 text-left ${card.bgColor} ${
                            isActive ? card.activeBorder : card.borderColor
                        }`}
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
                                className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] sm:text-[10px] font-medium border truncate ${
                                    isActive
                                        ? card.activeBadge
                                        : `${card.textColor} bg-white/75 dark:bg-slate-900/60 border-current/25`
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
