import {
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
    ShieldCheck,
    Store,
    User,
    X,
} from 'lucide-react';

import React, { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import { Switch } from '@/components/ui/switch';
import ReasonRejection from './Dialogs/ReasonRejection';
import { ApprovalHandler } from './Handler/ApprovalHandler';
import { RejectHandler } from './Handler/RejectHandler';
import type { vendor } from './type';

interface ViewVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
}

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    account_officer: 'Revenue Collector',
};

export function ViewVendorModal({
    open,
    onOpenChange,
    vendor,
}: ViewVendorModalProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [imageZoomOpen, setImageZoomOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

    const resetPageOnClose = (newOpen: boolean) => {
        onOpenChange(newOpen);
        if (!newOpen) setCurrentPage(1);
    };

    const handleApprove = () => {
        if (!vendor) return;

        ApprovalHandler.approveLetter(vendor, setIsProcessing, () =>
            window.location.reload(),
        );
    };

    const handleReject = () => {
        RejectHandler.handleReject(() => setRejectDialogOpen(true));
    };

    const handleRejectLetter = (vendorData: vendor, reason: string) => {
        RejectHandler.rejectLetter(
            vendorData,
            reason,
            setIsProcessing,
            () => setRejectDialogOpen(false),
            () => window.location.reload(),
        );
    };

    return (
        <>
            <Dialog open={open} onOpenChange={resetPageOnClose}>
                <DialogContent className="!w-[70vw] !max-w-[1300px] !h-[90vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                    {/* Header ─ very compact */}
                    <DialogHeader className="px-4 py-2 bg-gradient-to-r from-slate-300 to-slate-200 dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                                <User size={14} className="text-white" />
                            </div>
                            <div className="flex items-center gap-3">
                                <DialogTitle className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                    {vendor?.vendor_first_name ??
                                        vendor?.vendor?.first_name ??
                                        ''}{' '}
                                    {vendor?.vendor_last_name ??
                                        vendor?.vendor?.last_name ??
                                        ''}
                                </DialogTitle>
                                <div className="flex items-center gap-2 text-[9px] text-slate-500">
                                    <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                        #{vendor?.user_id}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar size={9} />{' '}
                                        {vendor?.created_at
                                            ? new Date(
                                                  vendor.created_at,
                                              ).toLocaleDateString()
                                            : '—'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                            <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-full px-2.5 py-1">
                                <div
                                    className={`w-2 h-2 rounded-full ${currentPage === 1 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                                />
                                <div
                                    className={`w-2 h-2 rounded-full ${currentPage === 2 ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                                />
                            </div>
                            <span className="font-medium">
                                {currentPage === 1
                                    ? 'Vendor Info'
                                    : 'Letter of Intent'}
                            </span>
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
                                        value={`USRN-${vendor?.user_id}`}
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

                                {/* Approval status block – compact */}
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
                                            <Badge
                                                variant="outline"
                                                className="text-xs px-2.5 py-0.5 font-bold uppercase"
                                            >
                                                {vendor?.vendor
                                                    ?.approval_status ||
                                                    'Pending'}
                                            </Badge>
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
                            <div className="h-full flex flex-col">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <FileText
                                            size={15}
                                            className="text-blue-500"
                                        />
                                        <h2 className="text-sm font-bold uppercase tracking-wide text-center">
                                            Letter of Intent
                                        </h2>
                                    </div>
                                </div>

                                <div className="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
                                    <div className="bg-slate-100 dark:bg-slate-900/70 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center p-4 overflow-hidden">
                                        {vendor?.vendor?.letter_of_intent
                                            ?.file_path ? (
                                            <>
                                                <img
                                                    src={`/storage/${vendor?.vendor?.letter_of_intent?.file_path}`}
                                                    className="max-h-full max-w-full object-contain rounded shadow-sm bg-white cursor-pointer transition-transform hover:scale-105"
                                                    alt="Letter of Intent"
                                                    onError={(e) => {
                                                        console.error(
                                                            'Image failed to load:',
                                                            e,
                                                        );
                                                        console.error(
                                                            'Image URL:',
                                                            `/storage/${vendor?.vendor?.letter_of_intent?.file_path}`,
                                                        );
                                                    }}
                                                    onLoad={() => {
                                                        console.log(
                                                            'Image loaded successfully:',
                                                            `/storage/${vendor?.vendor?.letter_of_intent?.file_path}`,
                                                        );
                                                    }}
                                                    onClick={() =>
                                                        setImageZoomOpen(true)
                                                    }
                                                />
                                            </>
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

                                    {/* Approval Status Section */}
                                    <div className="bg-slate-100 dark:bg-slate-900/70 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-4 overflow-hidden">
                                        <div className="space-y-4">
                                            {/* Approval Status with Toggle */}
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <ShieldCheck
                                                        size={16}
                                                        className="text-slate-600 dark:text-slate-400"
                                                    />
                                                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                        Submission
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Date Information */}
                                            <div className="space-y-2 pt-2 border-t border-slate-300 dark:border-slate-600">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                                        Date Submitted:
                                                    </span>
                                                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                                        {vendor?.created_at
                                                            ? new Date(
                                                                  vendor.created_at,
                                                              ).toLocaleDateString()
                                                            : '—'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                                        Document Uploaded:
                                                    </span>
                                                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                                        {vendor?.vendor
                                                            ?.letter_of_intent
                                                            ?.created_at
                                                            ? new Date(
                                                                  vendor.vendor
                                                                      .letter_of_intent
                                                                      .created_at,
                                                              ).toLocaleDateString()
                                                            : '—'}
                                                    </span>
                                                </div>
                                                {vendor?.vendor
                                                    ?.approval_status ===
                                                    'approved' &&
                                                    vendor?.vendor
                                                        ?.letter_of_intent
                                                        ?.review_date && (
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                                Date Approved:
                                                            </span>
                                                            <span className="text-xs font-medium text-green-600 dark:text-green-400">
                                                                {new Date(
                                                                    vendor
                                                                        .vendor
                                                                        .letter_of_intent
                                                                        .review_date,
                                                                ).toLocaleDateString()}
                                                            </span>
                                                        </div>
                                                    )}
                                            </div>

                                            {vendor?.vendor?.letter_of_intent
                                                ?.file_path && (
                                                <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                                                    <div className="grid grid-cols-2 gap-3">
                                                        {/* Approval */}
                                                        <div
                                                            className={`flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all duration-300 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] ${
                                                                vendor?.vendor
                                                                    ?.approval_status ===
                                                                'approved'
                                                                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 hover:border-emerald-300 dark:hover:border-emerald-700'
                                                                    : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/30 hover:border-amber-300 dark:hover:border-amber-700'
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                    Status:
                                                                </span>
                                                                <span className="text-sm font-semibold text-slate-800 dark:text-white">
                                                                    {vendor
                                                                        ?.vendor
                                                                        ?.approval_status ===
                                                                    'approved'
                                                                        ? 'Approved'
                                                                        : 'Pending'}
                                                                </span>
                                                            </div>

                                                            <Switch
                                                                checked={
                                                                    vendor
                                                                        ?.vendor
                                                                        ?.approval_status ===
                                                                    'approved'
                                                                }
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) => {
                                                                    if (checked)
                                                                        handleApprove();
                                                                }}
                                                                disabled={
                                                                    isProcessing ||
                                                                    vendor
                                                                        ?.vendor
                                                                        ?.approval_status ===
                                                                        'approved'
                                                                }
                                                                className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-400 scale-85 cursor-pointer"
                                                            />
                                                        </div>

                                                        {/* Reject */}
                                                        {vendor?.vendor
                                                            ?.approval_status !==
                                                            'rejected' && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={
                                                                    handleReject
                                                                }
                                                                disabled={
                                                                    isProcessing
                                                                }
                                                                className="h-[42px] rounded-xl px-4 flex items-center justify-center gap-2 text-sm font-semibold bg-red-500 hover:bg-red-600 text-white border border-red-500/50 shadow-sm hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                                                            >
                                                                <X size={15} />
                                                                Reject
                                                            </Button>
                                                        )}
                                                    </div>

                                                    {/* Download Button - Below */}
                                                    <div className="pt-3">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => {
                                                                if (
                                                                    vendor
                                                                        ?.vendor
                                                                        ?.letter_of_intent
                                                                        ?.file_path
                                                                ) {
                                                                    window.open(
                                                                        `/storage/${vendor.vendor.letter_of_intent.file_path}`,
                                                                        '_blank',
                                                                        'noopener,noreferrer',
                                                                    );
                                                                }
                                                            }}
                                                            className="w-full h-12 rounded-xl px-4 flex items-center justify-center gap-2 text-sm font-semibold bg-blue-500/90 hover:bg-blue-600 text-white border border-blue-500/50 shadow-sm hover:shadow-md transition-all duration-300 backdrop-blur"
                                                        >
                                                            <Download
                                                                size={15}
                                                            />
                                                            Download Document
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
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
                <DialogContent className="!w-[40vw] !max-w-[1400px] !h-[90vh] p-2 p-0 overflow-hidden border-none shadow-2xl bg-black-200 flex items-center justify-center">
                    {vendor?.vendor?.letter_of_intent?.file_path && (
                        <img
                            src={`/storage/${vendor?.vendor?.letter_of_intent?.file_path}`}
                            className="max-w-full max-h-full object-contain"
                            alt="Letter of Intent - Zoomed"
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Rejection Dialog */}
            <ReasonRejection
                open={rejectDialogOpen}
                onOpenChange={setRejectDialogOpen}
                vendor={vendor}
                handleRejectLetter={handleRejectLetter}
            />
        </>
    );
}

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    if (!label) return <div />; // placeholder for empty cells

    return (
        <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-[11.5px] font-medium text-slate-800 dark:text-slate-200 leading-tight truncate">
                {value || '—'}
            </div>
        </div>
    );
}
