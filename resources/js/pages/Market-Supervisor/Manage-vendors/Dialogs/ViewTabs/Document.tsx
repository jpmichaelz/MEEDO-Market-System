import { Button } from '@/components/ui/button';
import { downloadVendorQrCard } from '@/utils/downloadVendorQrCard';
import {
    Calendar,
    CheckCircle2,
    Clock,
    Download,
    ExternalLink,
    FileText,
    History,
    Image as ImageIcon,
    Maximize2,
    QrCode,
    ShieldCheck,
    UserCheck,
    XCircle,
} from 'lucide-react';
import React, { useCallback, useState } from 'react';
import type { vendor } from '../../type';

function StatusPill({ status }: { status?: string }) {
    const s = (status ?? 'pending').toLowerCase();
    const cfg = {
        approved: {
            dot: 'bg-emerald-500',
            text: 'text-emerald-700 dark:text-emerald-300',
            bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800',
            label: 'Approved',
        },
        pending_loi_review: {
            dot: 'bg-blue-500',
            text: 'text-blue-700 dark:text-blue-300',
            bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800',
            label: 'Step 2: LOI Under Review',
        },
        loi_revision_required: {
            dot: 'bg-amber-500',
            text: 'text-amber-700 dark:text-amber-300',
            bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800',
            label: 'LOI Revision Required',
        },
        profile_changes_required: {
            dot: 'bg-amber-500',
            text: 'text-amber-700 dark:text-amber-300',
            bg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800',
            label: 'Profile Changes Required',
        },
        needs_in_person_visit: {
            dot: 'bg-rose-500',
            text: 'text-rose-700 dark:text-rose-300',
            bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800',
            label: 'In-Person Consultation Required',
        },
        rejected: {
            dot: 'bg-rose-500',
            text: 'text-rose-700 dark:text-rose-300',
            bg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800',
            label: 'Rejected',
        },
        pending: {
            dot: 'bg-blue-500',
            text: 'text-blue-700 dark:text-blue-300',
            bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800',
            label: 'Step 1: Profile Review',
        },
        pending_profile_review: {
            dot: 'bg-blue-500',
            text: 'text-blue-700 dark:text-blue-300',
            bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800',
            label: 'Step 1: Profile Review',
        },
    }[s] ?? {
        dot: 'bg-blue-500',
        text: 'text-blue-700 dark:text-blue-300',
        bg: 'bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-800',
        label: 'Step 1: Profile Review',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${cfg.bg} ${cfg.text}`}
        >
            <span className={`h-2 w-2 rounded-full ${cfg.dot} animate-pulse`} />
            {cfg.label}
        </span>
    );
}

interface DocumentTabProps {
    vendor: vendor | null;
    approvalStatus: string | undefined;
    setImageZoomOpen: (val: boolean) => void;
    loiUrl: string | null;
    qr_code: string | null;
    fullName: string;
}

export const DocumentTab = React.memo(function DocumentTab({
    vendor,
    approvalStatus,
    setImageZoomOpen,
    loiUrl,
    qr_code,
    fullName,
}: DocumentTabProps) {
    const [isDownloadingQr, setIsDownloadingQr] = useState(false);
    const loi =
        vendor?.letter_of_intent ??
        vendor?.vendor?.letter_of_intent ??
        (vendor as any)?.letterOfIntent;
    const vendorId =
        vendor?.user_id ??
        vendor?.vendor_id ??
        (vendor?.vendor as any)?.vendor_id;
    const stallNumber =
        vendor?.stall_number ?? vendor?.vendor?.stall_number ?? null;

    const isPhysicalLoi =
        loi?.file_path === 'physical_loi_on_file' ||
        (loi as any)?.is_physical === true ||
        loi?.file_name?.includes('Physical Paper LOI') ||
        loi?.file_name?.includes('Physical') ||
        (vendor as any)?.record_source === 'walk_in_digital';

    const openImageZoom = useCallback(() => {
        if (!isPhysicalLoi && loiUrl) {
            setImageZoomOpen(true);
        }
    }, [isPhysicalLoi, loiUrl, setImageZoomOpen]);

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

    return (
        <div className="space-y-4">
            {/* ── Section A: Letter of Intent (LOI) Verification ── */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] overflow-hidden shadow-sm">
                {/* Section Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                            <FileText size={16} />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Letter of Intent (LOI)
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Official vendor application document
                            </p>
                        </div>
                    </div>

                    <StatusPill status={approvalStatus} />
                </div>

                <div className="p-4 space-y-4">
                    {/* Submission Metadata Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800 text-xs">
                        <div>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                                <Calendar size={11} /> Registration Date
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block mt-0.5">
                                {vendor?.created_at
                                    ? new Date(
                                          vendor.created_at,
                                      ).toLocaleDateString('en-US', {
                                          month: 'short',
                                          day: 'numeric',
                                          year: 'numeric',
                                      })
                                    : '—'}
                            </span>
                        </div>

                        <div>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                                <FileText size={11} /> Submission Format
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block mt-0.5">
                                {isPhysicalLoi
                                    ? 'Physical Paper (In-Person)'
                                    : loi?.created_at
                                      ? new Date(
                                            loi.created_at,
                                        ).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric',
                                        })
                                      : 'Not yet uploaded'}
                            </span>
                        </div>

                        {loi?.reviewer && (
                            <div className="col-span-2 sm:col-span-1">
                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                                    <UserCheck size={11} /> Reviewed By
                                </span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200 block mt-0.5 truncate">
                                    {loi.reviewer.first_name}{' '}
                                    {loi.reviewer.last_name}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Document Preview Box */}
                    <div className="relative group flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 min-h-[200px] p-4 overflow-hidden">
                        {isPhysicalLoi ? (
                            <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                                <div className="p-3.5 rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 shadow-xs">
                                    <ShieldCheck size={36} />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300">
                                        <ShieldCheck
                                            size={13}
                                            className="text-emerald-600"
                                        />
                                        <span>Physical Paper LOI Verified</span>
                                    </div>
                                    <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 pt-1">
                                        Physical Hardcopy Filed in MEEDO Office
                                    </h5>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                                        This walk-in vendor submitted a signed
                                        physical Letter of Intent directly to
                                        the MEEDO Market Office. The hardcopy is
                                        officially archived in the office filing
                                        records.
                                    </p>
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono bg-white dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                                    Archive Record:{' '}
                                    {loi?.file_name ||
                                        'Physical Paper LOI (Verified in Office)'}
                                </div>
                            </div>
                        ) : loiUrl ? (
                            loiUrl.toLowerCase().includes('.pdf') ||
                            loi?.file_path?.toLowerCase().endsWith('.pdf') ||
                            loi?.file_name?.toLowerCase().endsWith('.pdf') ? (
                                <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                                    <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                                        <FileText size={36} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                            PDF Document Attached
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                            Letter of intent is submitted as a
                                            PDF document.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 pt-1">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="secondary"
                                            onClick={openImageZoom}
                                            className="text-xs h-8 px-3 gap-1.5 rounded-lg shadow-sm"
                                        >
                                            <Maximize2 size={12} />
                                            Preview PDF
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={downloadDocument}
                                            className="text-xs h-8 px-3 gap-1.5 rounded-lg shadow-sm"
                                        >
                                            <ExternalLink size={12} />
                                            Open in New Tab
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <img
                                        src={loiUrl}
                                        loading="lazy"
                                        className="max-h-[220px] max-w-full object-contain rounded-lg shadow-sm cursor-pointer transition-transform duration-200 group-hover:scale-102"
                                        alt="Letter of Intent"
                                        onClick={openImageZoom}
                                        onError={(e) => {
                                            if (vendorId) {
                                                const target = e.currentTarget;
                                                const fallback = `/staff/vendors/${vendorId}/loi-file`;
                                                if (
                                                    !target.src.includes(
                                                        '/staff/vendors/',
                                                    )
                                                ) {
                                                    target.src = fallback;
                                                }
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        onClick={openImageZoom}
                                        className="absolute top-3 right-3 opacity-90 group-hover:opacity-100 shadow-md bg-slate-900/80 hover:bg-slate-900 text-white text-xs h-7 px-2.5 gap-1.5 rounded-lg"
                                    >
                                        <Maximize2 size={12} />
                                        Zoom Preview
                                    </Button>
                                </>
                            )
                        ) : (
                            <div className="text-center py-6">
                                <ImageIcon
                                    size={32}
                                    className="mx-auto mb-2 text-slate-300 dark:text-slate-600"
                                />
                                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    No Document Uploaded
                                </p>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                    The vendor has not submitted a Letter of
                                    Intent yet.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Download & Rejection Reason Bar */}
                    {(approvalStatus === 'rejected' ||
                        approvalStatus === 'loi_revision_required') &&
                        (vendor?.vendor?.rejection_reason ||
                            vendor?.rejection_reason) && (
                            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs">
                                <span className="font-bold text-amber-700 dark:text-amber-400 block mb-1">
                                    {approvalStatus === 'loi_revision_required'
                                        ? 'LOI Revision Instructions:'
                                        : 'Rejection Reason:'}
                                </span>
                                <p className="text-amber-800 dark:text-amber-300">
                                    {vendor?.vendor?.rejection_reason ??
                                        vendor?.rejection_reason}
                                </p>
                            </div>
                        )}

                    {isPhysicalLoi && (
                        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs">
                            <ShieldCheck
                                size={16}
                                className="text-emerald-600 shrink-0"
                            />
                            <div>
                                <span className="font-bold text-emerald-900 dark:text-emerald-200 block text-xs">
                                    Physical Document on File
                                </span>
                                <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                                    Verified in person. Digital upload is not
                                    required for this walk-in vendor.
                                </span>
                            </div>
                        </div>
                    )}

                    {loiUrl && (
                        <Button
                            onClick={downloadDocument}
                            variant="outline"
                            className="w-full rounded-xl border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold h-9 text-xs gap-2"
                        >
                            <Download size={13} />
                            Download Document File
                        </Button>
                    )}
                </div>

                {/* Approved status banner */}
                {approvalStatus === 'approved' && (
                    <div className="px-4 py-3 bg-emerald-50/70 dark:bg-emerald-950/30 border-t border-emerald-100 dark:border-emerald-900/40 flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Letter of Intent Approved
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                Vendor registration review complete. Account is
                                active.
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* ── Section B: LOI Submission & Revision History ── */}
            {vendor?.loi_history && vendor.loi_history.length > 0 && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] overflow-hidden shadow-sm">
                    <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                <History size={15} />
                            </div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Submission & Revision History
                            </h4>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {vendor.loi_history.length}{' '}
                            {vendor.loi_history.length === 1
                                ? 'submission'
                                : 'submissions'}
                        </span>
                    </div>

                    <div className="p-4 space-y-3">
                        {vendor.loi_history.map((item, index) => {
                            const isItemApproved =
                                item.approval_status === 'approved';
                            const isItemRejected =
                                item.approval_status === 'rejected';
                            return (
                                <div
                                    key={item.loi_id ?? index}
                                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-900/40 space-y-2 text-xs"
                                >
                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <FileText
                                                size={14}
                                                className="text-slate-500 shrink-0"
                                            />
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                {item.file_name ||
                                                    `Submission #${
                                                        vendor.loi_history!
                                                            .length - index
                                                    }`}
                                            </span>
                                        </div>
                                        <span
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                isItemApproved
                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                    : isItemRejected
                                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                            }`}
                                        >
                                            {isItemApproved ? (
                                                <CheckCircle2 size={11} />
                                            ) : isItemRejected ? (
                                                <XCircle size={11} />
                                            ) : (
                                                <Clock size={11} />
                                            )}
                                            {isItemApproved
                                                ? 'Approved'
                                                : isItemRejected
                                                  ? 'Revision Requested'
                                                  : 'Pending Review'}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-4 text-[11px] text-slate-500">
                                        {item.created_at && (
                                            <span>
                                                Submitted: {item.created_at}
                                            </span>
                                        )}
                                        {item.review_date && (
                                            <span>
                                                Reviewed: {item.review_date}
                                            </span>
                                        )}
                                    </div>

                                    {item.rejection_reason && (
                                        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 p-2.5 text-[11px] text-amber-900 dark:text-amber-200">
                                            <span className="font-bold block mb-0.5">
                                                Supervisor Feedback / Note:
                                            </span>
                                            {item.rejection_reason}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Section C: Official Vendor QR Pass Card (Approved Vendors Only) ── */}
            {approvalStatus === 'approved' && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] overflow-hidden shadow-sm">
                    <div className="flex items-center justify-between px-4 py-3 bg-blue-50/60 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                <QrCode size={16} />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-200">
                                    Official Vendor Inspection Pass
                                </h4>
                                <p className="text-[11px] text-blue-700/80 dark:text-blue-300/80">
                                    Scan QR code for verification & digital
                                    inspection
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 flex flex-col sm:flex-row items-center gap-4">
                        <div className="flex-shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 bg-white shadow-sm">
                            {qr_code ? (
                                <img
                                    src={qr_code}
                                    loading="lazy"
                                    alt="Vendor QR Code"
                                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
                                    onError={(e) => {
                                        const target = e.currentTarget;
                                        const fallbackId =
                                            vendor?.vendor_id ??
                                            (vendor?.vendor as any)
                                                ?.vendor_id ??
                                            vendor?.user_id;
                                        if (
                                            !target.dataset.fallbackTried &&
                                            fallbackId
                                        ) {
                                            target.dataset.fallbackTried =
                                                'true';
                                            target.src = `/staff/vendors/${fallbackId}/qr-image?t=${Date.now()}`;
                                        }
                                    }}
                                />
                            ) : (
                                <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center bg-slate-50 rounded-lg">
                                    <p className="text-[10px] text-center text-slate-400 leading-tight px-1">
                                        No QR yet
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex-1 text-center sm:text-left space-y-1">
                            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {fullName}
                            </h5>
                            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                {stallNumber
                                    ? `Assigned Stall #${stallNumber}`
                                    : 'Stall not yet assigned'}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                Generates a printable ID card containing vendor
                                details and QR badge.
                            </p>
                        </div>

                        {qr_code && (
                            <Button
                                onClick={downloadQrCode}
                                disabled={isDownloadingQr}
                                className="w-full sm:w-auto shrink-0 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white font-semibold h-9 text-xs px-4 gap-2"
                            >
                                <Download size={13} />
                                {isDownloadingQr
                                    ? 'Generating Pass…'
                                    : 'Download QR Card'}
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});
DocumentTab.displayName = 'DocumentTab';
