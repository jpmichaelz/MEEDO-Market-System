import {
    Calendar,
    Download,
    FileText,
    Image as ImageIcon,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Store,
    User,
    X,
} from 'lucide-react';

import { useState } from 'react';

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

/* ─── tiny helpers ─── */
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
            <span className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug break-words">
                {value || '—'}
            </span>
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="col-span-2 sm:col-span-3 flex items-center gap-2 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 dark:text-blue-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-blue-100 dark:bg-blue-900/40" />
        </div>
    );
}

export function ViewVendorModal({
    open,
    onOpenChange,
    vendor,
}: ViewVendorModalProps) {
    const [activeTab, setActiveTab] = useState<'profile' | 'documents'>(
        'profile',
    );
    const [imageZoomOpen, setImageZoomOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

    const qrFileName = vendor?.qr_code ?? vendor?.vendor?.qr_code;
    const qr_code = qrFileName ? `/storage/qrcodes/${qrFileName}` : null;
    const approvalStatus =
        vendor?.approval_status ?? vendor?.vendor?.approval_status;
    const loi = vendor?.vendor?.letter_of_intent;
    const loiUrl = loi?.file_path ? `/storage/${loi.file_path}` : null;

    const fullName = [
        vendor?.vendor_first_name ?? vendor?.vendor?.first_name ?? '',
        vendor?.vendor_last_name ?? vendor?.vendor?.last_name ?? '',
    ]
        .filter(Boolean)
        .join(' ');

    const initials = fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

    const resetOnClose = (newOpen: boolean) => {
        onOpenChange(newOpen);
        if (!newOpen) setActiveTab('profile');
    };

    const handleApprove = () => {
        if (!vendor) return;
        ApprovalHandler.approveLetter(vendor, setIsProcessing, () =>
            window.location.reload(),
        );
    };
    const handleReject = () =>
        RejectHandler.handleReject(() => setRejectDialogOpen(true));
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
            <Dialog open={open} onOpenChange={resetOnClose}>
                {/*
                  Mobile: full-screen sheet (w-screen h-screen, no rounding on mobile)
                  Desktop: large centered dialog
                */}
                <DialogContent
                    className="
                    !p-0 overflow-hidden border-none shadow-2xl flex flex-col
                    bg-slate-100 dark:bg-slate-950

                    /* Mobile — full screen */
                    !w-screen !max-w-none !h-[100dvh] !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0

                    /* sm+ — slide up from bottom as sheet */
                    sm:!w-[95vw] sm:!max-w-none sm:!h-[95vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2

                    /* md+ — regular centered dialog */
                    md:!w-[80vw] md:!max-w-[1240px] md:!h-[90vh]
                "
                >
                    {/* ── Header ── */}
                    <DialogHeader className="relative overflow-hidden flex-shrink-0 px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-b border-blue-100 dark:border-slate-800 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%)]" />
                        <div className="absolute -top-10 right-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
                        <div className="absolute bottom-0 left-10 h-20 w-20 rounded-full bg-cyan-300/10 blur-2xl" />

                        <div className="relative flex items-center justify-between gap-3">
                            {/* Left — Avatar + Name + Status */}
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-sm shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold text-white">
                                        {initials || '?'}
                                    </span>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                                    <DialogTitle className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                                        {fullName || 'Unknown Vendor'}
                                    </DialogTitle>
                                    <div className="scale-90 origin-left">
                                        <StatusPill status={approvalStatus} />
                                    </div>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                                {[
                                    {
                                        key: 'profile' as const,
                                        label: 'Profile',
                                        icon: <User size={11} />,
                                    },
                                    {
                                        key: 'documents' as const,
                                        label: 'Docs',
                                        icon: <FileText size={11} />,
                                    },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 ${
                                            activeTab === tab.key
                                                ? 'bg-white text-blue-700 shadow-sm'
                                                : 'text-blue-100 hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        {tab.icon}
                                        <span className="hidden xs:inline sm:inline">
                                            {tab.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </DialogHeader>

                    {/* ── Scrollable Body ── */}
                    <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                        {/* ═══ TAB 1: Profile ═══ */}
                        {activeTab === 'profile' && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                                <SectionLabel>
                                    Personal Information
                                </SectionLabel>

                                {/* Full name spans full width on mobile */}
                                <Field
                                    icon={<User size={11} />}
                                    label="Full Name"
                                    value={fullName}
                                    colSpan="col-span-2 sm:col-span-1"
                                />
                                <Field
                                    icon={<Calendar size={11} />}
                                    label="Age"
                                    value={vendor?.age?.toString()}
                                />
                                <Field
                                    icon={<User size={11} />}
                                    label="Sex"
                                    value={vendor?.sex ?? vendor?.vendor?.sex}
                                />

                                <Field
                                    icon={<User size={11} />}
                                    label="Civil Status"
                                    value={
                                        vendor?.civil_status ??
                                        vendor?.vendor?.civil_status
                                    }
                                />
                                <Field
                                    icon={<User size={11} />}
                                    label="Occupation"
                                    value={
                                        vendor?.occupation ??
                                        vendor?.vendor?.occupation
                                    }
                                />
                                <Field
                                    icon={<Store size={11} />}
                                    label="Role"
                                    value={
                                        ROLE_LABELS[vendor?.role ?? 'vendor']
                                    }
                                />

                                <SectionLabel>Contact & Location</SectionLabel>

                                {/* Email spans full row on mobile */}
                                <Field
                                    icon={<Mail size={11} />}
                                    label="Email Address"
                                    value={
                                        vendor?.email ?? vendor?.vendor?.email
                                    }
                                    colSpan="col-span-2 sm:col-span-1"
                                />
                                <Field
                                    icon={<Phone size={11} />}
                                    label="Phone Number"
                                    value={
                                        vendor?.contact_number ??
                                        vendor?.vendor?.contact_number
                                    }
                                />
                                <Field
                                    icon={<MapPin size={11} />}
                                    label="Residence"
                                    value={
                                        vendor?.residence ??
                                        vendor?.vendor?.residence
                                    }
                                />

                                {/* Home address */}
                                <Field
                                    icon={<MapPin size={11} />}
                                    label="Home Address"
                                    value={
                                        vendor?.address ??
                                        vendor?.vendor?.address
                                    }
                                    colSpan="col-span-2 sm:col-span-2"
                                />
                                <Field
                                    icon={<Store size={11} />}
                                    label="Annual Gross Income"
                                    value={
                                        (vendor?.annual_gross_income ??
                                        vendor?.vendor?.annual_gross_income)
                                            ? `₱${Number(vendor?.annual_gross_income ?? vendor?.vendor?.annual_gross_income).toLocaleString()}`
                                            : undefined
                                    }
                                />

                                <SectionLabel>Approval</SectionLabel>

                                {/* Status card — full width always */}
                                <div
                                    className={`col-span-2 sm:col-span-3 rounded-xl border p-3.5 ${
                                        approvalStatus === 'approved'
                                            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                            : approvalStatus === 'rejected'
                                              ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                              : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-2.5">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck
                                                size={14}
                                                className={
                                                    approvalStatus ===
                                                    'approved'
                                                        ? 'text-emerald-600'
                                                        : approvalStatus ===
                                                            'rejected'
                                                          ? 'text-red-600'
                                                          : 'text-amber-600'
                                                }
                                            />
                                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                                Approval Status
                                            </span>
                                        </div>
                                        <StatusPill status={approvalStatus} />
                                    </div>

                                    {approvalStatus === 'approved' &&
                                        loi?.review_date && (
                                            <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
                                                <div>
                                                    Reviewed by:{' '}
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                        {
                                                            loi.reviewer
                                                                ?.first_name
                                                        }{' '}
                                                        {
                                                            loi.reviewer
                                                                ?.last_name
                                                        }
                                                    </span>
                                                </div>
                                                <div>
                                                    Date:{' '}
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                        {new Date(
                                                            loi.review_date,
                                                        ).toLocaleDateString(
                                                            'en-US',
                                                            {
                                                                month: 'long',
                                                                day: 'numeric',
                                                                year: 'numeric',
                                                            },
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                    {approvalStatus === 'rejected' &&
                                        vendor?.vendor?.rejection_reason && (
                                            <div>
                                                <p className="text-[11px] font-semibold text-red-600 dark:text-red-400 mb-1">
                                                    Reason for Rejection
                                                </p>
                                                <p className="text-xs text-red-700 dark:text-red-300 bg-white/70 dark:bg-red-950/30 rounded-lg p-2.5 border border-red-200/70">
                                                    {
                                                        vendor.vendor
                                                            .rejection_reason
                                                    }
                                                </p>
                                            </div>
                                        )}

                                    {(!approvalStatus ||
                                        approvalStatus === 'pending') && (
                                        <p className="text-xs text-amber-700 dark:text-amber-400">
                                            Awaiting review. Go to{' '}
                                            <button
                                                onClick={() =>
                                                    setActiveTab('documents')
                                                }
                                                className="font-semibold underline underline-offset-2"
                                            >
                                                Documents
                                            </button>{' '}
                                            to approve or reject.
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ═══ TAB 2: Documents ═══ */}
                        {activeTab === 'documents' && (
                            <div className="flex flex-col gap-3">
                                {/* Letter of Intent card */}
                                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                    <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                        <FileText
                                            size={13}
                                            className="text-blue-500"
                                        />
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
                                                              ).toLocaleDateString(
                                                                  'en-US',
                                                                  {
                                                                      month: 'short',
                                                                      day: 'numeric',
                                                                      year: 'numeric',
                                                                  },
                                                              )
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
                                                              ).toLocaleDateString(
                                                                  'en-US',
                                                                  {
                                                                      month: 'short',
                                                                      day: 'numeric',
                                                                      year: 'numeric',
                                                                  },
                                                              )
                                                            : 'Not yet uploaded'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Document image */}
                                            <div className="flex items-center justify-center rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 min-h-[160px] sm:min-h-[200px]">
                                                {loiUrl ? (
                                                    <img
                                                        src={loiUrl}
                                                        className="max-h-[160px] sm:max-h-[200px] max-w-full object-contain rounded-lg cursor-zoom-in hover:scale-105 transition-transform p-2"
                                                        alt="Letter of Intent"
                                                        onClick={() =>
                                                            setImageZoomOpen(
                                                                true,
                                                            )
                                                        }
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
                                                            The vendor has not
                                                            submitted a letter
                                                            of intent yet.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            {loiUrl && (
                                                <Button
                                                    onClick={() =>
                                                        window.open(
                                                            loiUrl,
                                                            '_blank',
                                                            'noopener,noreferrer',
                                                        )
                                                    }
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
                                                    approvalStatus ===
                                                    'approved'
                                                        ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                                        : approvalStatus ===
                                                            'rejected'
                                                          ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                                          : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <ShieldCheck
                                                            size={13}
                                                            className={
                                                                approvalStatus ===
                                                                'approved'
                                                                    ? 'text-emerald-600'
                                                                    : approvalStatus ===
                                                                        'rejected'
                                                                      ? 'text-red-600'
                                                                      : 'text-amber-600'
                                                            }
                                                        />
                                                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                                            Application Status
                                                        </span>
                                                    </div>
                                                    <StatusPill
                                                        status={approvalStatus}
                                                    />
                                                </div>

                                                {approvalStatus ===
                                                    'approved' &&
                                                    loi?.review_date && (
                                                        <div className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                                                            <div className="flex justify-between">
                                                                <span>
                                                                    Approved by
                                                                </span>
                                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                                    {
                                                                        loi
                                                                            .reviewer
                                                                            ?.first_name
                                                                    }{' '}
                                                                    {
                                                                        loi
                                                                            .reviewer
                                                                            ?.last_name
                                                                    }
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span>
                                                                    Date
                                                                    approved
                                                                </span>
                                                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                                                    {new Date(
                                                                        loi.review_date,
                                                                    ).toLocaleDateString(
                                                                        'en-US',
                                                                        {
                                                                            month: 'short',
                                                                            day: 'numeric',
                                                                            year: 'numeric',
                                                                        },
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}

                                                {approvalStatus ===
                                                    'rejected' &&
                                                    vendor?.vendor
                                                        ?.rejection_reason && (
                                                        <div>
                                                            <p className="text-[10px] font-semibold text-red-600 mb-1">
                                                                Reason for
                                                                Rejection
                                                            </p>
                                                            <p className="text-[11px] text-red-700 dark:text-red-300 bg-white/70 dark:bg-red-950/30 rounded-lg p-2 border border-red-200/60">
                                                                {
                                                                    vendor
                                                                        .vendor
                                                                        .rejection_reason
                                                                }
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
                                                                approvalStatus ===
                                                                'approved'
                                                                    ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
                                                                    : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700'
                                                            }`}
                                                        >
                                                            <div className="min-w-0 flex-1 pr-3">
                                                                <p className="text-xs font-semibold text-slate-800 dark:text-white">
                                                                    Approve
                                                                    Application
                                                                </p>
                                                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                                                                    {approvalStatus ===
                                                                    'approved'
                                                                        ? 'This vendor has been approved'
                                                                        : 'Toggle to approve this vendor'}
                                                                </p>
                                                            </div>
                                                            <Switch
                                                                checked={
                                                                    approvalStatus ===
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
                                                                    approvalStatus ===
                                                                        'approved'
                                                                }
                                                                className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-slate-300 cursor-pointer shrink-0"
                                                            />
                                                        </div>

                                                        {approvalStatus !==
                                                            'rejected' && (
                                                            <Button
                                                                variant="outline"
                                                                onClick={
                                                                    handleReject
                                                                }
                                                                disabled={
                                                                    isProcessing
                                                                }
                                                                className="w-full rounded-lg border-red-200 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:border-red-800 dark:text-red-400 font-semibold gap-2 h-9 text-xs"
                                                            >
                                                                <X size={13} />
                                                                Reject
                                                                Application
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
                                            For verification and market
                                            inspections
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4 p-4">
                                        <div className="flex-shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 p-2 bg-white">
                                            {qr_code ? (
                                                <img
                                                    src={qr_code}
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
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                                Present this QR code when
                                                scanning at the market entrance
                                                or during inspections.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Image Zoom — full screen on mobile */}
            <Dialog open={imageZoomOpen} onOpenChange={setImageZoomOpen}>
                <DialogContent
                    className="
                    !p-3 overflow-hidden border-none shadow-2xl
                    bg-white dark:bg-slate-950 flex items-center justify-center
                    !w-screen !max-w-none !h-[100dvh] !rounded-none !top-0 !left-0 !translate-x-0 !translate-y-0
                    sm:!w-[90vw] sm:!max-w-[900px] sm:!h-[90vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2
                "
                >
                    {loiUrl && (
                        <img
                            src={loiUrl}
                            className="max-w-full max-h-full object-contain rounded-lg"
                            alt="Letter of Intent — Full View"
                        />
                    )}
                </DialogContent>
            </Dialog>

            <ReasonRejection
                open={rejectDialogOpen}
                onOpenChange={setRejectDialogOpen}
                vendor={vendor}
                handleRejectLetter={handleRejectLetter}
            />
        </>
    );
}
