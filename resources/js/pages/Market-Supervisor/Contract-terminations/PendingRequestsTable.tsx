import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    MapPin,
    MessageSquare,
    ShieldAlert,
    Store,
    User,
} from 'lucide-react';
import React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PendingTerminationRequest } from './types';

interface PendingRequestsTableProps {
    requests: PendingTerminationRequest[];
    onReview: (request: PendingTerminationRequest) => void;
}

export const PendingRequestsTable: React.FC<PendingRequestsTableProps> = ({
    requests,
    onReview,
}) => {
    if (requests.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-12 text-center">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                    <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    No Pending Termination Requests
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                    All vendor-initiated contract termination requests have been processed and reviewed.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {requests.map((request) => {
                    const hasBalance = request.outstanding_balance > 0;

                    return (
                        <div
                            key={request.rental_id}
                            className="rounded-2xl border border-amber-200/80 dark:border-amber-900/40 bg-slate-50 dark:bg-[#121824] p-4 sm:p-5 shadow-xs transition-all hover:shadow-md flex flex-col justify-between gap-4 relative overflow-hidden"
                        >
                            {/* Accent top stripe */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500/80" />

                            <div className="space-y-3.5">
                                {/* Top row: Stall & Request Status */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                                            <Store className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                                                <span>Stall #{request.stall_number}</span>
                                                <Badge
                                                    variant="outline"
                                                    className="border-amber-500/30 text-amber-700 dark:text-amber-300 bg-amber-500/10 text-[10px] font-bold px-2 py-0.5 rounded-md"
                                                >
                                                    Pending Review
                                                </Badge>
                                            </h4>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                <MapPin className="h-3 w-3" />
                                                <span>
                                                    {request.establishment_name}
                                                    {request.section_name ? ` · ${request.section_name}` : ''}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Balance Badge */}
                                    <div>
                                        {hasBalance ? (
                                            <Badge
                                                variant="destructive"
                                                className="text-[11px] font-bold px-2.5 py-1 bg-rose-600 hover:bg-rose-600 shadow-xs"
                                            >
                                                Unpaid: ₱
                                                {Number(request.outstanding_balance).toLocaleString('en-US', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </Badge>
                                        ) : (
                                            <Badge
                                                variant="outline"
                                                className="border-emerald-500/40 text-emerald-700 bg-emerald-500/10 dark:text-emerald-300 text-[11px] font-semibold px-2.5 py-0.5"
                                            >
                                                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                                                ₱0.00 Due
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                {/* Vendor info block */}
                                <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                                    <div>
                                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 block">
                                            Vendor
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block mt-0.5">
                                            {request.vendor_name}
                                        </span>
                                        {request.vendor_contact && (
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                                                {request.vendor_contact}
                                            </span>
                                        )}
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 block">
                                            Reason
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize truncate block mt-0.5">
                                            {request.reason.replace(/_/g, ' ')}
                                        </span>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 flex items-center gap-1">
                                            <Clock className="h-3 w-3 text-slate-400" />
                                            {request.requested_at}
                                        </span>
                                    </div>
                                </div>

                                {/* Notes if any */}
                                {request.notes && (
                                    <div className="text-xs p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-slate-700 dark:text-slate-300 italic flex items-start gap-2">
                                        <MessageSquare className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                        <span className="leading-snug">"{request.notes}"</span>
                                    </div>
                                )}
                            </div>

                            {/* Action Footer */}
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Rate: ₱
                                    {Number(request.monthly_rent).toLocaleString('en-US', {
                                        minimumFractionDigits: 2,
                                    })}
                                    /mo
                                </span>

                                <Button
                                    size="sm"
                                    onClick={() => onReview(request)}
                                    className="rounded-xl text-xs h-8 px-4 font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs gap-1.5"
                                >
                                    <ShieldAlert className="h-3.5 w-3.5" />
                                    Review Request
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
