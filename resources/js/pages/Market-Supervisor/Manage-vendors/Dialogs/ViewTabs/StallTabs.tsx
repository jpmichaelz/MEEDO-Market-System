import { Calendar, MapPin, Store } from 'lucide-react';
import React from 'react';
import { getStallStatusSvg } from '@/utils/stallStatus';
import type { vendor } from '../../type';

function Field({
    icon,
    label,
    value,
    colSpan,
}: {
    icon: React.ReactNode;
    label: string;
    value?: string | null;
    colSpan?: string;
}) {
    return (
        <div
            className={`flex flex-col gap-1 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 px-3 py-2.5 ${colSpan ?? ''}`}
        >
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="text-slate-400 dark:text-slate-500 shrink-0">
                    {icon}
                </span>
                {label}
            </span>
            <span className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug wrap-break-words">
                {value || '—'}
            </span>
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 dark:text-blue-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-blue-100 dark:bg-blue-900/40" />
        </div>
    );
}

interface StallTabsProps {
    vendor: vendor | null;
}

export const StallTabs = React.memo(function StallTabs({
    vendor,
}: StallTabsProps) {
    const stallNumber = vendor?.stall_number ?? vendor?.vendor?.stall_number;
    const stallStatus = vendor?.stall_status ?? 'available';
    const isOccupied = stallStatus === 'occupied';
    const stallImagePath = getStallStatusSvg(stallStatus, isOccupied);

    return (
        <div className="flex flex-col gap-3">
            {/* Stall Information Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                    <Store size={13} className="text-blue-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Stall Information
                    </span>
                </div>

                <div className="p-3 sm:p-4">
                    {stallNumber && (
                        <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
                            <img
                                src={stallImagePath}
                                alt={`Stall ${stallNumber}`}
                                loading="lazy"
                                className="w-32 h-32 object-contain rounded-xl border border-slate-200 dark:border-slate-700"
                            />
                        </div>
                    )}
                    <div className="grid grid-cols-1 gap-2 sm:gap-3 max-w-sm">
                        <SectionLabel>Stall Details</SectionLabel>

                        <Field
                            icon={<Store size={11} />}
                            label="Stall Number"
                            value={stallNumber}
                        />
                        <Field
                            icon={<MapPin size={11} />}
                            label="Establishment"
                            value={vendor?.establishment}
                        />
                        <Field
                            icon={<Calendar size={11} />}
                            label="Rental Status"
                            value={vendor?.rental_status}
                        />
                    </div>
                </div>
            </div>

            {/* No Stalls Placeholder */}
            {!stallNumber && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-6 text-center">
                    <Store
                        size={36}
                        className="mx-auto mb-3 text-slate-300 dark:text-slate-600"
                    />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        No Stall Assigned
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        This vendor does not have an assigned stall yet.
                    </p>
                </div>
            )}
        </div>
    );
});
StallTabs.displayName = 'StallTabs';
