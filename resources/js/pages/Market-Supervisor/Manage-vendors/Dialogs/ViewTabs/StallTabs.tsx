import { AlertTriangle, Calendar, FileText, MapPin, Store } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { getStallStatusSvg } from '@/utils/stallStatus';
import type { vendor } from '../../type';
import type {
    ActiveStallRentalItem} from '../TerminateContractDialog';
import {
    TerminateContractDialog,
} from '../TerminateContractDialog';
import type {
    PendingTerminationRequestItem} from '../TerminationRequestReviewDialog';
import {
    TerminationRequestReviewDialog,
} from '../TerminationRequestReviewDialog';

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
    const [terminateDialogOpen, setTerminateDialogOpen] = useState(false);
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
    const [selectedReviewRequest, setSelectedReviewRequest] =
        useState<PendingTerminationRequestItem | null>(null);

    const pendingRequestData: PendingTerminationRequestItem | null =
        (vendor as any)?.pending_termination_request ?? null;

    // Auto-open termination review dialog when vendor has a pending request
    useEffect(() => {
        if (pendingRequestData) {
            setSelectedReviewRequest(pendingRequestData);
            setReviewDialogOpen(true);
        }
    }, [pendingRequestData]);

    const stallNumber = vendor?.stall_number ?? vendor?.vendor?.stall_number;
    const stallStatus = vendor?.stall_status ?? 'available';
    const isOccupied = stallStatus === 'occupied';
    const stallImagePath = getStallStatusSvg(stallStatus, isOccupied);

    const fullName =
        [
            vendor?.vendor_first_name ?? vendor?.vendor?.first_name ?? '',
            vendor?.vendor_last_name ?? vendor?.vendor?.last_name ?? '',
        ]
            .filter(Boolean)
            .join(' ') || 'Vendor';

    // Mock/extracted active rentals list for the dialog
    const activeStallsData: ActiveStallRentalItem[] =
        (vendor as any)?.active_stalls ??
        (stallNumber
            ? [
                  {
                      rental_id: (vendor as any)?.rental_id ?? 1,
                      stall_id: (vendor as any)?.stall_id ?? 1,
                      stall_number: stallNumber,
                      establishment_name: vendor?.establishment,
                      monthly_rent: (vendor as any)?.rental_rate ?? 0,
                      outstanding_balance:
                          (vendor as any)?.outstanding_balance ?? 0,
                      has_balance:
                          ((vendor as any)?.outstanding_balance ?? 0) > 0,
                      start_date: (vendor as any)?.start_date ?? 'N/A',
                      end_date: (vendor as any)?.end_date ?? 'N/A',
                  },
              ]
            : []);

    return (
        <div className="flex flex-col gap-3">
            {/* Pending Request Alert Banner */}
            {pendingRequestData && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>
                            Vendor requested contract termination for{' '}
                            <strong>
                                Stall {pendingRequestData.stall_number}
                            </strong>
                            .
                        </span>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="text-xs h-7 bg-amber-600 hover:bg-amber-700 text-white border-none gap-1 font-semibold"
                        onClick={() => {
                            setSelectedReviewRequest(pendingRequestData);
                            setReviewDialogOpen(true);
                        }}
                    >
                        Review Request
                    </Button>
                </div>
            )}

            {/* Stall Information Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                    <div className="flex items-center gap-2">
                        <Store size={13} className="text-blue-500" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            Stall Information
                        </span>
                    </div>

                    {stallNumber && (
                        <Button
                            variant="destructive"
                            size="sm"
                            className="h-7 text-xs px-2.5 font-semibold gap-1"
                            onClick={() => setTerminateDialogOpen(true)}
                        >
                            <FileText className="h-3.5 w-3.5" /> End Contract
                        </Button>
                    )}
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

            {/* Dialogs */}
            <TerminateContractDialog
                isOpen={terminateDialogOpen}
                onClose={() => setTerminateDialogOpen(false)}
                vendorName={fullName}
                stalls={activeStallsData}
            />

            <TerminationRequestReviewDialog
                isOpen={reviewDialogOpen}
                onClose={() => setReviewDialogOpen(false)}
                requestItem={selectedReviewRequest}
            />
        </div>
    );
});
StallTabs.displayName = 'StallTabs';
