import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { downloadVendorQrCard } from '@/utils/downloadVendorQrCard';
import {
    Download,
    FileText,
    Image as ImageIcon,
    ShieldCheck,
    X,
} from 'lucide-react';
import React, { useCallback, useState } from 'react';
import type { vendor } from '../../type';

function StatusPill({ status }: { status?: string }) {
    const s = (status ?? 'pending').toLowerCase();
    const cfg = {
        approved: {
            dot: 'bg-emerald-400',
            text: 'text-emerald-800',
            bg: 'bg-emerald-100 border-emerald-300',
            label: 'Approved',
        },
        rejected: {
            dot: 'bg-red-400',
            text: 'text-red-800',
            bg: 'bg-red-100 border-red-300',
            label: 'Rejected',
        },
        pending: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Pending Review',
        },
    }[s] ?? {
        dot: 'bg-amber-400',
        text: 'text-amber-800',
        bg: 'bg-amber-100 border-amber-300',
        label: 'Pending Review',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.bg} ${cfg.text}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
}

interface DocumentTabProps {
    vendor: vendor | null;
    approvalStatus: string | undefined;
    setIsProcessing: (val: boolean) => void;
    handleApprove: () => void;
    handleReject: () => void;
    setImageZoomOpen: (val: boolean) => void;
    setRejectDialogOpen: (val: boolean) => void;
    isProcessing: boolean;
    loiUrl: string | null;
    qr_code: string | null;
    fullName: string;
}

export const DocumentTab = React.memo(function DocumentTab({
    vendor,
    approvalStatus,
    handleApprove,
    handleReject,
    setImageZoomOpen,
    isProcessing,
    loiUrl,
    qr_code,
    fullName,
}: DocumentTabProps) {
    const [isDownloadingQr, setIsDownloadingQr] = useState(false);
    const loi = vendor?.vendor?.letter_of_intent;
    const stallNumber =
        vendor?.stall_number ?? vendor?.vendor?.stall_number ?? null;

    const openImageZoom = useCallback(() => {
        setImageZoomOpen(true);
    }, [setImageZoomOpen]);

    const downloadDocument = useCallback(() => {
        if (loiUrl) {
            window.open(loiUrl, '_blank', 'noopener,noreferrer');
        }
    }, [loiUrl]);

    const downloadQrCode = useCallback(async () => {
        if (!qr_code) {
            return;
        }

        setIsDownloadingQr(true);
        try {
            await downloadVendorQrCard({
                qrCodeUrl: qr_code,
                vendorName: fullName,
                stallNumber,
            });
        } catch {
            // Fallback: download the raw QR if card rendering fails
            const link = document.createElement('a');
            link.href = qr_code;
            link.download = 'vendor-qr-code.svg';
            link.rel = 'noopener noreferrer';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } finally {
            setIsDownloadingQr(false);
        }
    }, [qr_code, fullName, stallNumber]);

    const handleApproveToggle = useCallback(
        (checked: boolean) => {
            if (checked) {
                handleApprove();
            }
        },
        [handleApprove],
    );

    return (
        <div className="flex flex-col gap-3">
            {/* Letter of Intent card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                    <FileText size={13} className="text-blue-500" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Letter of Intent
                    </span>
                </div>

                {/*
                  Mobile: single column stack
                  md+: two-column grid
                */}
                <div className="flex flex-col md:grid md:grid-cols-2 gap-4 p-3 sm:p-4">
                    {/* Document preview */}
                    <div className="flex flex-col gap-2">
                        {/* Submission meta */}
                        <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                            <div className="px-3 py-2">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                                    Date Submitted
                                </p>
                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                    {vendor?.created_at
                                        ? new Date(
                                              vendor.created_at,
                                          ).toLocaleDateString('en-US', {
                                              month: 'short',
                                              day: 'numeric',
                                              year: 'numeric',
                                          })
                                        : '—'}
                                </p>
                            </div>
                            <div className="px-3 py-2">
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                                    Doc Uploaded
                                </p>
                                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                    {loi?.created_at
                                        ? new Date(
                                              loi.created_at,
                                          ).toLocaleDateString('en-US', {
                                              month: 'short',
                                              day: 'numeric',
                                              year: 'numeric',
                                          })
                                        : 'Not yet uploaded'}
                                </p>
                            </div>
                        </div>

                        {/* Document image */}
                        <div className="flex items-center justify-center rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 min-h-[160px] sm:min-h-[200px]">
                            {loiUrl ? (
                                <img
                                    src={loiUrl}
                                    loading="lazy"
                                    className="max-h-[160px] sm:max-h-[200px] max-w-full object-contain rounded-lg cursor-zoom-in hover:scale-105 transition-transform p-2"
                                    alt="Letter of Intent"
                                    onClick={openImageZoom}
                                />
                            ) : (
                                <div className="text-center py-6">
                                    <ImageIcon
                                        size={28}
                                        className="mx-auto mb-2 text-slate-300 dark:text-slate-600"
                                    />
                                    <p className="text-xs font-medium text-slate-400">
                                        No document uploaded
                                    </p>
                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                        The vendor has not submitted a letter of
                                        intent yet.
                                    </p>
                                </div>
                            )}
                        </div>

                        {loiUrl && (
                            <Button
                                onClick={downloadDocument}
                                className="w-full rounded-xl bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white border-0 gap-2 font-semibold h-9 text-xs"
                            >
                                <Download size={13} />
                                Download Document
                            </Button>
                        )}
                    </div>

                    {/* Status + Actions */}
                    <div className="flex flex-col gap-2">
                        {/* Status pill */}
                        <div
                            className={`rounded-xl border p-3 ${
                                approvalStatus === 'approved'
                                    ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                    : approvalStatus === 'rejected'
                                      ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                      : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-1.5">
                                    <ShieldCheck
                                        size={13}
                                        className={
                                            approvalStatus === 'approved'
                                                ? 'text-emerald-600'
                                                : approvalStatus === 'rejected'
                                                  ? 'text-red-600'
                                                  : 'text-amber-600'
                                        }
                                    />
                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Application Status
                                    </span>
                                </div>
                                <StatusPill status={approvalStatus} />
                            </div>

                            {approvalStatus === 'approved' &&
                                loi?.review_date && (
                                    <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                                        <div className="flex justify-between">
                                            <span>Approved by</span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                {loi.reviewer?.first_name}{' '}
                                                {loi.reviewer?.last_name}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Date approved</span>
                                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                                {new Date(
                                                    loi.review_date,
                                                ).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                )}

                            {approvalStatus === 'rejected' &&
                                vendor?.vendor?.rejection_reason && (
                                    <div>
                                        <p className="text-[10px] font-semibold text-red-600 mb-1">
                                            Reason for Rejection
                                        </p>
                                        <p className="text-[11px] text-red-700 dark:text-red-300 bg-white/70 dark:bg-red-950/30 rounded-lg p-2 border border-red-200/60">
                                            {vendor.vendor.rejection_reason}
                                        </p>
                                    </div>
                                )}
                        </div>

                        {/* Review Actions */}
                        {loiUrl && (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 overflow-hidden">
                                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Review Actions
                                    </span>
                                </div>
                                <div className="p-3 space-y-2">
                                    <div
                                        className={`flex items-center justify-between rounded-lg px-3 py-2.5 border ${
                                            approvalStatus === 'approved'
                                                ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                                : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700'
                                        }`}
                                    >
                                        <div className="min-w-0 flex-1 pr-3">
                                            <p className="text-xs font-semibold text-slate-800 dark:text-white">
                                                Approve Application
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                                                {approvalStatus === 'approved'
                                                    ? 'This vendor has been approved'
                                                    : 'Toggle to approve this vendor'}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={
                                                approvalStatus === 'approved'
                                            }
                                            onCheckedChange={
                                                handleApproveToggle
                                            }
                                            disabled={
                                                isProcessing ||
                                                approvalStatus === 'approved'
                                            }
                                            className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-slate-300 cursor-pointer shrink-0"
                                        />
                                    </div>

                                    {approvalStatus !== 'rejected' && (
                                        <Button
                                            variant="outline"
                                            onClick={handleReject}
                                            disabled={isProcessing}
                                            className="w-full rounded-lg border-red-200 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:border-red-800 dark:text-red-400 font-semibold gap-2 h-9 text-xs"
                                        >
                                            <X size={13} />
                                            Reject Application
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* QR Code card */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-4 py-2.5 bg-blue-600 dark:bg-blue-800">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-white">
                        Vendor QR Code
                    </p>
                    <p className="text-[10px] text-blue-200 mt-0.5">
                        For verification and market inspections
                    </p>
                </div>
                <div className="flex flex-col gap-3 p-4">
                    <div className="flex items-center gap-4">
                        <div className="flex-shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 p-2 bg-white">
                            {qr_code ? (
                                <img
                                    src={qr_code}
                                    loading="lazy"
                                    alt="Vendor QR Code"
                                    className="w-14 h-14 sm:w-16 sm:h-16 object-contain"
                                />
                            ) : (
                                <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-slate-50 rounded-lg">
                                    <p className="text-[10px] text-center text-slate-400 leading-tight px-1">
                                        No QR yet
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                                {fullName}
                            </p>
                            <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                                {stallNumber
                                    ? `Stall ${stallNumber}`
                                    : 'Stall not assigned'}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                Download includes vendor name, stall number, and
                                QR on one printable card.
                            </p>
                        </div>
                    </div>
                    {qr_code && (
                        <Button
                            onClick={downloadQrCode}
                            disabled={isDownloadingQr}
                            className="w-full rounded-xl bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white border-0 gap-2 font-semibold h-9 text-xs"
                        >
                            <Download size={13} />
                            {isDownloadingQr
                                ? 'Preparing card…'
                                : 'Download QR Card'}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
});
DocumentTab.displayName = 'DocumentTab';
