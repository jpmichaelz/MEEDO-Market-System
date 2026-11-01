import {
    AlertTriangle,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Download,
    FileText,
    Hash,
    Image as ImageIcon,
    Mail,
    MapPin,
    PhilippinePeso,
    Phone,
    RotateCcw,
    ShieldCheck,
    Store,
    User,
    XCircle,
} from 'lucide-react';

import { useState } from 'react';

import { DetailRow } from '@/components/DetailRow';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import ReasonRejection from './Dialogs/ReasonRejection';
import type { vendor } from './type';

interface EditVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
    handleRejectLetter?: (vendor: vendor, reason: string) => void;
}

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    account_officer: 'Revenue Collector',
};

export function EditVendorModal({
    open,
    onOpenChange,
    vendor,
    handleToggleApproval,
    handleRejectLetter,
}: EditVendorModalProps) {
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [imageZoomOpen, setImageZoomOpen] = useState(false);

    const loiRecord =
        vendor?.vendor?.letter_of_intent ?? (vendor as any)?.letter_of_intent;
    const vendorUserId =
        (vendor as any)?.user_id ??
        (vendor?.vendor as any)?.user_id ??
        (vendor?.vendor as any)?.vendor_id;
    const loiUrl =
        (loiRecord as any)?.file_url ||
        (vendorUserId
            ? `/staff/vendors/${vendorUserId}/loi-file`
            : loiRecord?.file_path
              ? `/storage/${loiRecord.file_path}`
              : null);

    const resetPageOnClose = (newOpen: boolean) => {
        onOpenChange(newOpen);
        if (!newOpen) setCurrentPage(1);
    };
    return (
        <>
            <Dialog open={open} onOpenChange={resetPageOnClose}>
                <DialogContent className="!w-screen !max-w-none !h-[100dvh] !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0 sm:!w-[90vw] sm:!max-w-[1100px] sm:!h-[88vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2 p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                    {/* Header ─ cohesive blue theme */}
                    <DialogHeader className="relative overflow-hidden flex-shrink-0 px-4 sm:px-6 py-3 sm:py-3.5 border-b border-blue-100 dark:border-slate-800 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-between">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%)]" />
                        <div className="absolute -top-10 right-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />

                        <div className="relative flex items-center gap-3">
                            <div className="h-9 w-9 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl flex items-center justify-center text-white shadow-xs">
                                <User size={16} />
                            </div>
                            <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                    <DialogTitle className="text-sm sm:text-base font-bold text-white leading-tight">
                                        {vendor?.vendor_first_name ??
                                            vendor?.vendor?.first_name ??
                                            ''}{' '}
                                        {vendor?.vendor_last_name ??
                                            vendor?.vendor?.last_name ??
                                            ''}
                                    </DialogTitle>
                                    <span className="font-mono bg-white/20 text-white border border-white/30 px-1.5 py-0.5 rounded text-[10px] font-semibold">
                                        #{vendor?.user_id}
                                    </span>
                                </div>
                                <span className="flex items-center gap-1 text-[11px] text-blue-100 mt-0.5">
                                    <Calendar size={11} /> Registered{' '}
                                    {vendor?.created_at
                                        ? new Date(
                                              vendor.created_at,
                                          ).toLocaleDateString()
                                        : '—'}
                                </span>
                            </div>
                        </div>

                        <div className="relative flex items-center gap-2">
                            <div className="flex items-center gap-1.5 bg-black/20 backdrop-blur-sm border border-white/20 rounded-full px-2.5 py-1 text-white text-[11px] font-medium">
                                <div
                                    className={`w-2 h-2 rounded-full ${currentPage === 1 ? 'bg-cyan-300' : 'bg-white/40'}`}
                                />
                                <div
                                    className={`w-2 h-2 rounded-full ${currentPage === 2 ? 'bg-cyan-300' : 'bg-white/40'}`}
                                />
                                <span className="ml-1 text-white">
                                    {currentPage === 1
                                        ? 'Vendor Info'
                                        : 'Letter of Intent'}
                                </span>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* Main content */}
                    <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3">
                        {currentPage === 1 ? (
                            <div className="h-full flex flex-col overflow-y-auto">
                                {/* Single compact grid – no section headers */}
                                <div className="grid grid-cols-3 gap-2 text-[11px]">
                                    <DetailRow
                                        label="Full Name"
                                        value={`${vendor?.vendor_first_name ?? vendor?.vendor?.first_name ?? ''} ${
                                            vendor?.vendor_last_name ??
                                            vendor?.vendor?.last_name ??
                                            ''
                                        }`}
                                        icon={<User size={13} />}
                                    />
                                    <DetailRow
                                        label="Email"
                                        value={
                                            vendor?.email ??
                                            vendor?.vendor?.email ??
                                            '—'
                                        }
                                        icon={<Mail size={13} />}
                                    />
                                    <DetailRow
                                        label="Contact Number"
                                        value={
                                            vendor?.contact_number ??
                                            vendor?.vendor?.contact_number ??
                                            '—'
                                        }
                                        icon={<Phone size={13} />}
                                    />
                                    <DetailRow
                                        label="User Access"
                                        value={
                                            ROLE_LABELS[
                                                vendor?.role ?? 'vendor'
                                            ]
                                        }
                                        icon={<ShieldCheck size={13} />}
                                    />
                                    <DetailRow
                                        label="System ID"
                                        value={`USER-${vendor?.user_id}`}
                                        icon={<Hash size={13} />}
                                    />
                                    <DetailRow
                                        label="Assigned Role"
                                        value={
                                            ROLE_LABELS[
                                                vendor?.role ?? 'vendor'
                                            ]
                                        }
                                        icon={<Store size={13} />}
                                    />
                                    <DetailRow
                                        label="Registration Date"
                                        value={
                                            vendor?.created_at
                                                ? new Date(
                                                      vendor.created_at,
                                                  ).toLocaleDateString()
                                                : '—'
                                        }
                                        icon={<Calendar size={13} />}
                                    />
                                    <DetailRow
                                        label="Market Status"
                                        value={
                                            vendor?.vendor?.approval_status ||
                                            'Pending'
                                        }
                                        icon={<ShieldCheck size={13} />}
                                    />
                                    <DetailRow
                                        label="Home Address"
                                        value={
                                            vendor?.address ??
                                            vendor?.vendor?.address ??
                                            '—'
                                        }
                                        icon={<MapPin size={13} />}
                                    />
                                    <DetailRow
                                        label="Residence"
                                        value={
                                            vendor?.residence ??
                                            vendor?.vendor?.residence ??
                                            '—'
                                        }
                                        icon={<MapPin size={13} />}
                                    />
                                    <DetailRow
                                        label="Age"
                                        value={vendor?.age?.toString() ?? '—'}
                                        icon={<User size={13} />}
                                    />
                                    <DetailRow
                                        label="Sex"
                                        value={
                                            vendor?.sex ??
                                            vendor?.vendor?.sex ??
                                            '—'
                                        }
                                        icon={<User size={13} />}
                                    />
                                    <DetailRow
                                        label="Civil Status"
                                        value={
                                            vendor?.civil_status ??
                                            vendor?.vendor?.civil_status ??
                                            '—'
                                        }
                                        icon={<User size={13} />}
                                    />
                                    <DetailRow
                                        label="Occupation"
                                        value={
                                            vendor?.occupation ??
                                            vendor?.vendor?.occupation ??
                                            '—'
                                        }
                                        icon={<Store size={13} />}
                                    />
                                    <DetailRow
                                        label="Annual Income"
                                        value={
                                            (vendor?.annual_gross_income ??
                                            vendor?.vendor?.annual_gross_income)
                                                ? `₱${Number(vendor?.annual_gross_income ?? vendor?.vendor?.annual_gross_income).toLocaleString()}`
                                                : '—'
                                        }
                                        icon={<PhilippinePeso size={13} />}
                                    />
                                </div>

                                {/* Approval status block – compact with Edit functionality */}
                                <div className="mt-4 border-t border-slate-200 dark:border-slate-700 pt-3">
                                    <div
                                        className={`p-3 rounded-lg border ${
                                            vendor?.vendor?.approval_status ===
                                            'approved'
                                                ? 'bg-green-100 border-green-300 dark:bg-green-950/30 dark:border-green-700'
                                                : vendor?.vendor
                                                        ?.approval_status ===
                                                    'rejected'
                                                  ? 'bg-red-50/70 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                                  : 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <ShieldCheck
                                                    size={18}
                                                    className={
                                                        vendor?.vendor
                                                            ?.approval_status ===
                                                        'approved'
                                                            ? 'text-green-600'
                                                            : vendor?.vendor
                                                                    ?.approval_status ===
                                                                'rejected'
                                                              ? 'text-red-600'
                                                              : 'text-amber-600'
                                                    }
                                                />
                                                <span className="font-semibold text-sm">
                                                    Approval Status
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant="outline"
                                                    className={`text-xs px-2.5 py-0.5 font-bold uppercase ${
                                                        vendor?.vendor?.approval_status === 'approved'
                                                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                            : vendor?.vendor?.approval_status === 'rejected'
                                                              ? 'border-rose-300 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                                              : 'border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                                                    }`}
                                                >
                                                    {vendor?.vendor
                                                        ?.approval_status ||
                                                        'Pending'}
                                                </Badge>
                                                {vendor && (
                                                    vendor.vendor?.approval_status === 'approved' ? (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleToggleApproval(vendor, false)}
                                                            className="group h-7 px-2.5 text-xs font-semibold inline-flex items-center gap-1.5 rounded-lg border-rose-200/80 bg-rose-50/70 text-rose-700 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-900/50 shadow-2xs transition-all active:scale-95 cursor-pointer"
                                                        >
                                                            <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 shrink-0 transition-transform group-hover:scale-110" />
                                                            <span>Revoke Approval</span>
                                                        </Button>
                                                    ) : vendor.vendor?.approval_status !== 'rejected' ? (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            onClick={() => handleToggleApproval(vendor, true)}
                                                            className="h-7 px-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                                                        >
                                                            Approve Vendor
                                                        </Button>
                                                    ) : null
                                                )}
                                            </div>
                                        </div>

                                        {vendor?.vendor?.approval_status ===
                                            'approved' &&
                                            vendor?.vendor?.letter_of_intent
                                                ?.review_date && (
                                                <div className="mt-2.5 pt-2.5 border-t border-emerald-100 dark:border-emerald-900/40 text-[10px] text-slate-600 dark:text-slate-400 grid grid-cols-2 gap-2">
                                                    <div>
                                                        Reviewed by:{' '}
                                                        <span className="font-medium text-slate-800 dark:text-slate-200">
                                                            {
                                                                vendor.vendor
                                                                    .letter_of_intent
                                                                    .reviewer
                                                                    ?.first_name
                                                            }{' '}
                                                            {
                                                                vendor.vendor
                                                                    .letter_of_intent
                                                                    .reviewer
                                                                    ?.last_name
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="text-right">
                                                        Date:{' '}
                                                        <span className="font-medium text-slate-800 dark:text-slate-200">
                                                            {new Date(
                                                                vendor.vendor
                                                                    .letter_of_intent
                                                                    .review_date,
                                                            ).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}

                                        {vendor?.vendor?.approval_status ===
                                            'rejected' &&
                                            vendor?.vendor
                                                ?.rejection_reason && (
                                                <div className="mt-2.5 pt-2 border-t border-red-100 dark:border-red-900/40">
                                                    <div className="text-[10px] font-medium text-red-700 dark:text-red-300 mb-1">
                                                        Rejection Reason
                                                    </div>
                                                    <p className="text-[11px] text-red-800 dark:text-red-200 bg-red-50/50 dark:bg-red-950/30 p-2 rounded border border-red-200/60 dark:border-red-800/40">
                                                        {
                                                            vendor.vendor
                                                                .rejection_reason
                                                        }
                                                    </p>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Page 2: Letter of Intent ─ almost unchanged but tighter padding */
                            <div className="h-full p-5 flex flex-col">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <FileText
                                            size={15}
                                            className="text-blue-500"
                                        />
                                        <h2 className="text-sm font-bold uppercase tracking-wide">
                                            Letter of Intent
                                        </h2>
                                    </div>
                                    <div className="flex gap-2">
                                        {(vendor?.vendor?.approval_status ===
                                            'pending' ||
                                            !vendor?.vendor
                                                ?.approval_status) && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setShowRejectDialog(true)
                                                }
                                                className="h-7 text-xs px-3 bg-amber-500 hover:bg-amber-600 text-white border-none gap-1"
                                            >
                                                <RotateCcw
                                                    size={13}
                                                    className="mr-1"
                                                />{' '}
                                                Request Revision
                                            </Button>
                                        )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-7 text-xs px-3 bg-blue-600 hover:bg-blue-700 text-white border-none"
                                            disabled={
                                                !vendor?.vendor
                                                    ?.letter_of_intent
                                                    ?.file_path
                                            }
                                        >
                                            <Download
                                                size={13}
                                                className="mr-1.5"
                                            />{' '}
                                            Download
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex-1 bg-slate-100 dark:bg-slate-900/70 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center p-4 overflow-hidden">
                                    {loiUrl ? (
                                        <img
                                            src={loiUrl}
                                            className="max-h-full max-w-full object-contain rounded shadow-sm bg-white cursor-pointer transition-transform hover:scale-105"
                                            alt="Letter of Intent"
                                            onError={(e) => {
                                                const target = e.currentTarget;
                                                if (
                                                    vendorUserId &&
                                                    !target.src.includes(
                                                        '/staff/vendors/',
                                                    )
                                                ) {
                                                    target.src = `/staff/vendors/${vendorUserId}/loi-file`;
                                                }
                                            }}
                                            onClick={() =>
                                                setImageZoomOpen(true)
                                            }
                                        />
                                    ) : (
                                        <div className="text-center text-slate-400">
                                            <ImageIcon
                                                size={44}
                                                className="mx-auto mb-2 opacity-60"
                                            />
                                            <p className="text-xs font-medium uppercase tracking-wide">
                                                No document uploaded
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    {/* Footer navigation – compact */}
                    <div className="px-5 py-2.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                            Page {currentPage} / 2
                        </span>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(1)}
                                disabled={currentPage === 1}
                                className="h-7 px-3 text-xs"
                            >
                                <ChevronLeft size={13} className="mr-1" /> Prev
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(2)}
                                disabled={currentPage === 2}
                                className="h-7 px-3 text-xs"
                            >
                                Next <ChevronRight size={13} className="ml-1" />
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Image Zoom Modal */}
            <Dialog open={imageZoomOpen} onOpenChange={setImageZoomOpen}>
                <DialogContent className="!w-[95vw] !max-w-[1400px] !h-[90vh] p-0 overflow-hidden border-none shadow-2xl bg-black flex items-center justify-center">
                    {loiUrl && (
                        <img
                            src={loiUrl}
                            className="max-w-full max-h-full object-contain"
                            alt="Letter of Intent - Zoomed"
                        />
                    )}
                </DialogContent>
            </Dialog>

            <ReasonRejection
                open={showRejectDialog}
                onOpenChange={setShowRejectDialog}
                vendor={vendor}
                handleRejectLetter={handleRejectLetter!}
            />
        </>
    );
}
