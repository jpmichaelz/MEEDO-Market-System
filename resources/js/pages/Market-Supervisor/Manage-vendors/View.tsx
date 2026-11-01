import {
    ExternalLink,
    FileText,
    ShieldCheck,
    Store,
    User,
    X,
} from 'lucide-react';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { VendorReviewStepper } from './Components/VendorReviewStepper';
import { DocumentTab } from './Dialogs/ViewTabs/Document';
import { ProfileTab } from './Dialogs/ViewTabs/Profile';
import { StallTabs } from './Dialogs/ViewTabs/StallTabs';
import type { vendor } from './type';

function StatusPill({ status }: { status?: string }) {
    const s = (status ?? 'pending').toLowerCase();
    const cfg = {
        approved: {
            dot: 'bg-emerald-500',
            text: 'text-emerald-800 dark:text-emerald-300',
            bg: 'bg-emerald-100 border-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800',
            label: 'Approved',
        },
        pending_loi_review: {
            dot: 'bg-blue-500',
            text: 'text-blue-800 dark:text-blue-300',
            bg: 'bg-blue-100 border-blue-300 dark:bg-blue-950/40 dark:border-blue-800',
            label: 'Step 2: LOI Review',
        },
        loi_revision_required: {
            dot: 'bg-amber-500',
            text: 'text-amber-800 dark:text-amber-300',
            bg: 'bg-amber-100 border-amber-300 dark:bg-amber-950/40 dark:border-amber-800',
            label: 'LOI Revision Required',
        },
        profile_changes_required: {
            dot: 'bg-amber-500',
            text: 'text-amber-800 dark:text-amber-300',
            bg: 'bg-amber-100 border-amber-300 dark:bg-amber-950/40 dark:border-amber-800',
            label: 'Profile Changes Required',
        },
        needs_in_person_visit: {
            dot: 'bg-rose-500',
            text: 'text-rose-800 dark:text-rose-300',
            bg: 'bg-rose-100 border-rose-300 dark:bg-rose-950/40 dark:border-rose-800',
            label: 'In-Person Visit Required',
        },
        rejected: {
            dot: 'bg-rose-500',
            text: 'text-rose-800 dark:text-rose-300',
            bg: 'bg-rose-100 border-rose-300 dark:bg-rose-950/40 dark:border-rose-800',
            label: 'Rejected',
        },
        pending: {
            dot: 'bg-blue-400',
            text: 'text-blue-800 dark:text-blue-300',
            bg: 'bg-blue-100 border-blue-300 dark:bg-blue-950/40 dark:border-blue-800',
            label: 'Step 1: Profile Review',
        },
        pending_profile_review: {
            dot: 'bg-blue-400',
            text: 'text-blue-800 dark:text-blue-300',
            bg: 'bg-blue-100 border-blue-300 dark:bg-blue-950/40 dark:border-blue-800',
            label: 'Step 1: Profile Review',
        },
    }[s] ?? {
        dot: 'bg-blue-400',
        text: 'text-blue-800 dark:text-blue-300',
        bg: 'bg-blue-100 border-blue-300 dark:bg-blue-950/40 dark:border-blue-800',
        label: 'Step 1: Profile Review',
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

interface ViewVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
    initialTab?: 'profile' | 'documents' | 'stalls';
    onUpdateVendors?: () => void;
    onArchiveVendor?: (vendor: vendor) => void;
}

export function ViewVendorModal({
    open,
    onOpenChange,
    vendor,
    initialTab = 'profile',
    onUpdateVendors,
    onArchiveVendor,
}: ViewVendorModalProps) {
    const [activeTab, setActiveTab] = useState<
        'profile' | 'documents' | 'stalls'
    >(initialTab);
    const [imageZoomOpen, setImageZoomOpen] = useState(false);

    const vendorId =
        vendor?.vendor_id ??
        (vendor?.vendor as any)?.vendor_id ??
        vendor?.user_id;
    const qrFileName = vendor?.qr_code ?? vendor?.vendor?.qr_code;
    const qr_code = qrFileName
        ? qrFileName.startsWith('http') || qrFileName.startsWith('/')
            ? qrFileName
            : `/storage/qrcodes/${qrFileName}`
        : vendorId
          ? `/staff/vendors/${vendorId}/qr-image`
          : null;

    const approvalStatus =
        vendor?.approval_status ?? vendor?.vendor?.approval_status;
    const isReviewMode = approvalStatus !== 'approved';

    const loi =
        vendor?.letter_of_intent ??
        vendor?.vendor?.letter_of_intent ??
        (vendor as any)?.letterOfIntent;
    const rawLoiPath = loi?.file_path;
    const isPhysicalLoi =
        rawLoiPath === 'physical_loi_on_file' ||
        (loi as any)?.is_physical === true ||
        loi?.file_name?.includes('Physical Paper LOI') ||
        loi?.file_name?.includes('Physical') ||
        (vendor as any)?.record_source === 'walk_in_digital';
    const streamLoiUrl =
        vendorId && loi && !isPhysicalLoi
            ? `/staff/vendors/${vendorId}/loi-file`
            : null;
    const loiUrl = isPhysicalLoi
        ? null
        : ((loi as any)?.file_url ??
          streamLoiUrl ??
          (rawLoiPath
              ? rawLoiPath.startsWith('http') || rawLoiPath.startsWith('/')
                  ? rawLoiPath
                  : `/storage/${rawLoiPath}`
              : null));

    useEffect(() => {
        if (open) {
            if (isReviewMode) {
                const s = (approvalStatus ?? 'pending').toLowerCase();
                const profileApproved = [
                    'pending_loi_review',
                    'loi_revision_required',
                    'needs_in_person_visit',
                ].includes(s);
                if (initialTab === 'documents' && profileApproved) {
                    setActiveTab('documents');
                } else if (profileApproved && initialTab !== 'profile') {
                    setActiveTab('documents');
                } else {
                    setActiveTab('profile');
                }
            } else {
                setActiveTab(initialTab);
            }
        }
    }, [open, initialTab, isReviewMode, approvalStatus]);

    const fullName = useMemo(() => {
        return [
            vendor?.vendor_first_name ?? vendor?.vendor?.first_name ?? '',
            vendor?.vendor_last_name ?? vendor?.vendor?.last_name ?? '',
        ]
            .filter(Boolean)
            .join(' ');
    }, [vendor]);

    const initials = useMemo(() => {
        return fullName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((n) => n[0].toUpperCase())
            .join('');
    }, [fullName]);

    const resetOnClose = useCallback(
        (newOpen: boolean) => {
            onOpenChange(newOpen);
            if (!newOpen) setActiveTab('profile');
        },
        [onOpenChange],
    );

    const handleTabClick = useCallback(
        (tabKey: 'profile' | 'documents' | 'stalls') => {
            if (isReviewMode && tabKey === 'stalls') return;
            setActiveTab(tabKey);
        },
        [isReviewMode],
    );

    const tabs = useMemo(
        () => [
            {
                key: 'profile' as const,
                label: 'Profile',
                icon: <User size={11} />,
                badge: false,
            },
            {
                key: 'documents' as const,
                label: 'Docs',
                icon: <FileText size={11} />,
                badge: false,
            },
            {
                key: 'stalls' as const,
                label: 'Stalls',
                icon: <Store size={11} />,
                badge: false,
            },
        ],
        [],
    );

    return (
        <>
            <Dialog open={open} onOpenChange={resetOnClose}>
                {/*
                  Mobile: full-screen sheet (w-screen h-screen, no rounding on mobile)
                  Desktop: large centered dialog
                */}
                <DialogContent
                    showCloseButton={false}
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
                                    <div className="scale-90 origin-left flex items-center gap-1.5 flex-wrap">
                                        <StatusPill status={approvalStatus} />
                                        <span
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                                (vendor?.account_status || (vendor?.vendor as any)?.account_status) === 'active'
                                                    ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40'
                                                    : 'bg-slate-500/20 text-slate-200 border-slate-400/40'
                                            }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                    (vendor?.account_status || (vendor?.vendor as any)?.account_status) === 'active'
                                                        ? 'bg-emerald-400 animate-pulse'
                                                        : 'bg-slate-400'
                                                }`}
                                            />
                                            {(vendor?.account_status || (vendor?.vendor as any)?.account_status) === 'active'
                                                ? 'Account Active'
                                                : 'Account Inactive'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Tabs (View Mode Only) + Close Button */}
                            <div className="flex items-center gap-2 shrink-0">
                                {!isReviewMode && (
                                    <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                                        {tabs.map((tab) => (
                                            <button
                                                key={tab.key}
                                                onClick={() =>
                                                    handleTabClick(tab.key)
                                                }
                                                className={`relative flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 ${
                                                    activeTab === tab.key
                                                        ? 'bg-white text-blue-700 shadow-sm'
                                                        : 'text-blue-100 hover:bg-white/10 hover:text-white'
                                                }`}
                                            >
                                                {tab.icon}
                                                <span className="hidden xs:inline sm:inline">
                                                    {tab.label}
                                                </span>
                                                {tab.badge && (
                                                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={() => onOpenChange(false)}
                                    aria-label="Close modal"
                                    className="h-8 w-8 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* ── 2-Step Sequential Stepper for Market Supervisor (Review Mode Only) ── */}
                    {vendor && isReviewMode && (
                        <VendorReviewStepper
                            vendor={vendor}
                            activeTab={activeTab}
                            onTabChange={handleTabClick}
                            onSuccess={onUpdateVendors}
                        />
                    )}

                    {/* ── Scrollable Body ── */}
                    <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                        {/* ═══ TAB 1: Profile ═══ */}
                        {activeTab === 'profile' && (
                            <ProfileTab
                                vendor={vendor}
                                approvalStatus={approvalStatus}
                                setActiveTab={handleTabClick}
                                setImageZoomOpen={setImageZoomOpen}
                                fullName={fullName}
                                onArchiveVendor={onArchiveVendor}
                            />
                        )}

                        {/* ═══ TAB 2: Documents ═══ */}
                        {activeTab === 'documents' && (
                            <DocumentTab
                                vendor={vendor}
                                approvalStatus={approvalStatus}
                                setImageZoomOpen={setImageZoomOpen}
                                loiUrl={loiUrl}
                                qr_code={qr_code}
                                fullName={fullName}
                            />
                        )}

                        {/* ═══ TAB 3: Stalls (View Mode Only) ═══ */}
                        {activeTab === 'stalls' && !isReviewMode && (
                            <StallTabs vendor={vendor} />
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Image / Document Zoom — full screen on mobile */}
            <Dialog open={imageZoomOpen} onOpenChange={setImageZoomOpen}>
                <DialogContent
                    className="
                    !p-0 overflow-hidden border-none shadow-2xl flex flex-col
                    bg-white dark:bg-slate-950
                    !w-screen !max-w-none !h-[100dvh] !rounded-none !top-0 !left-0 !translate-x-0 !translate-y-0
                    sm:!w-[90vw] sm:!max-w-[900px] sm:!h-[90vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2
                "
                >
                    <DialogHeader className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex-shrink-0">
                        <div className="flex items-center justify-between gap-3 pr-6">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                                    <FileText size={16} />
                                </div>
                                <div className="min-w-0 text-left">
                                    <DialogTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                        Submitted Letter of Intent (LOI)
                                    </DialogTitle>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                        {fullName || 'Vendor'}
                                    </p>
                                </div>
                            </div>
                            <StatusPill status={approvalStatus} />
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-auto p-3 sm:p-4 bg-slate-100/70 dark:bg-slate-950 flex items-center justify-center">
                        {isPhysicalLoi ? (
                            <div className="flex flex-col items-center justify-center p-6 text-center space-y-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md shadow-xs">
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
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                        This walk-in vendor submitted a signed
                                        physical Letter of Intent directly to
                                        the MEEDO Market Office.
                                    </p>
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono bg-slate-50 dark:bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                                    Archive Record:{' '}
                                    {loi?.file_name ||
                                        'Physical Paper LOI (Verified in Office)'}
                                </div>
                            </div>
                        ) : loiUrl ? (
                            loiUrl.toLowerCase().includes('.pdf') ||
                            loi?.file_path?.toLowerCase().endsWith('.pdf') ||
                            loi?.file_name?.toLowerCase().endsWith('.pdf') ? (
                                <iframe
                                    src={loiUrl}
                                    title="Letter of Intent Document"
                                    className="w-full h-full rounded-lg border-0 bg-white"
                                />
                            ) : (
                                <img
                                    src={loiUrl}
                                    className="max-w-full max-h-full object-contain rounded-lg shadow-sm"
                                    alt="Letter of Intent — Full View"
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
                            )
                        ) : (
                            <div className="text-center py-8 px-4">
                                <FileText
                                    size={36}
                                    className="mx-auto mb-2 text-slate-300 dark:text-slate-600"
                                />
                                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    No Letter of Intent Uploaded
                                </p>
                                <p className="text-[11px] text-slate-400 mt-1">
                                    The vendor has not submitted a Letter of
                                    Intent yet.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
                        <div>
                            {loiUrl && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        window.open(
                                            loiUrl,
                                            '_blank',
                                            'noopener,noreferrer',
                                        )
                                    }
                                    className="h-8 text-xs gap-1.5 rounded-xl"
                                >
                                    <ExternalLink size={13} />
                                    Open in New Tab
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setImageZoomOpen(false)}
                                className="h-8 text-xs rounded-xl"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
