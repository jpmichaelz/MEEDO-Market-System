import axios from 'axios';
import { Archive, Mail, Phone, ShieldCheck, Store } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import type { vendor as VendorType } from '../type';

interface ArchiveVendorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: VendorType | null;
    onSuccess: () => void;
}

interface ActiveStallSummary {
    rental_id?: number;
    stall_id?: number;
    stall_number?: string;
}

export const ArchiveVendorDialog: React.FC<ArchiveVendorDialogProps> = ({
    open,
    onOpenChange,
    vendor,
    onSuccess,
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!vendor) return null;

    const username =
        (vendor as Record<string, any>).username || `vendor_${vendor.user_id}`;

    const vendorFullName = vendor.vendor
        ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`.trim() ||
          username
        : `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim() ||
          username;

    const initials =
        vendorFullName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((n: string) => n[0]?.toUpperCase() || '')
            .join('') || 'V';

    const email = vendor.vendor?.email || vendor.email;
    const phone = vendor.vendor?.contact_number || vendor.contact_number;
    const activeStalls: ActiveStallSummary[] =
        ((vendor as Record<string, any>)
            .active_stalls as ActiveStallSummary[]) || [];

    const handleConfirmArchive = async () => {
        setIsSubmitting(true);
        try {
            const response = await axios.delete(
                `/market-supervisor/vendors/${vendor.user_id}`,
                {
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    withCredentials: true,
                    timeout: 10000,
                },
            );

            if (response.data?.success || response.status === 200) {
                toast.success(
                    response.data?.message ||
                        'Vendor archived successfully. Records preserved in Archive.',
                );
                onOpenChange(false);
                onSuccess();
            } else {
                toast.error(
                    response.data?.message || 'Failed to archive vendor.',
                );
            }
        } catch (error: any) {
            console.error('Failed to archive vendor:', error);
            const msg =
                error.response?.data?.message ||
                error.response?.data?.error ||
                'Failed to archive vendor.';
            toast.error(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-slate-900 flex flex-col">
                {/* ── Header Banner ── */}
                <div className="relative px-5 sm:px-6 py-4.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_40%)] pointer-events-none" />
                    <div className="relative flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 shadow-xs shrink-0">
                                <Archive className="h-5 w-5 text-white" />
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-base font-bold text-white truncate">
                                    Archive Vendor Account
                                </DialogTitle>
                                <DialogDescription className="text-xs text-white/85 mt-0.5">
                                    Safely deactivate vendor without losing data
                                </DialogDescription>
                            </div>
                        </div>

                        <div className="hidden xs:flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white shrink-0">
                            <span>Safe Action</span>
                        </div>
                    </div>
                </div>

                {/* ── Body ── */}
                <div className="p-5 sm:p-6 space-y-4 text-xs text-slate-600 dark:text-slate-300">
                    {/* Vendor Profile Preview Card */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
                        <Avatar className="h-10 w-10 border border-slate-200 dark:border-slate-700 shrink-0">
                            <AvatarFallback className="bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 font-bold text-xs">
                                {initials}
                            </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">
                                {vendorFullName}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                                @{username}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                                {email && (
                                    <span className="flex items-center gap-1 truncate">
                                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                                        {email}
                                    </span>
                                )}
                                {phone && (
                                    <span className="flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                                        {phone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Active Stalls info if any */}
                    {activeStalls.length > 0 && (
                        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 space-y-1.5">
                            <div className="font-semibold text-xs flex items-center gap-1.5">
                                <Store className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                Active Stall Leases will be Terminated
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                                {activeStalls.map((s) => (
                                    <Badge
                                        key={
                                            s.rental_id ||
                                            s.stall_id ||
                                            s.stall_number
                                        }
                                        variant="outline"
                                        className="bg-white dark:bg-slate-900 text-amber-800 dark:text-amber-300 border-amber-300 text-[10px]"
                                    >
                                        Stall {s.stall_number}
                                    </Badge>
                                ))}
                            </div>
                            <p className="text-[11px] text-amber-700 dark:text-amber-400/90 leading-normal">
                                The assigned stalls will be released and marked
                                available for new applicants.
                            </p>
                        </div>
                    )}

                    {/* Data Preservation Safety Assurance */}
                    <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                            <div className="font-semibold text-xs">
                                Financial History is Preserved
                            </div>
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-400/90 leading-relaxed">
                                All past payments, official receipts, and
                                invoices are protected and archived for
                                municipal audit compliance. You can restore this
                                vendor anytime from the Archive repository.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Footer ── */}
                <div className="flex items-center justify-end gap-2 px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-800">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSubmitting}
                        onClick={() => onOpenChange(false)}
                        className="h-8 text-xs font-semibold cursor-pointer"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        disabled={isSubmitting}
                        onClick={handleConfirmArchive}
                        className="h-8 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
                    >
                        {isSubmitting ? (
                            <span className="flex items-center gap-1.5">
                                <Spinner className="w-3.5 h-3.5" />
                                Archiving...
                            </span>
                        ) : (
                            <span className="flex items-center gap-1.5">
                                <Archive className="w-3.5 h-3.5" />
                                Archive Vendor
                            </span>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
