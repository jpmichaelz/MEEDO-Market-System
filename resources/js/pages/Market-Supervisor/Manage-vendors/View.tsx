import { FileText, Store, User } from 'lucide-react';

import { useCallback, useMemo, useState } from 'react';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import ReasonRejection from './Dialogs/ReasonRejection';
import { DocumentTab } from './Dialogs/ViewTabs/Document';
import { ProfileTab } from './Dialogs/ViewTabs/Profile';
import { StallTabs } from './Dialogs/ViewTabs/StallTabs';
import { ApprovalHandler } from './Handler/ApprovalHandler';
import { RejectHandler } from './Handler/RejectHandler';
import type { vendor } from './type';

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

interface ViewVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
}

export function ViewVendorModal({
    open,
    onOpenChange,
    vendor,
}: ViewVendorModalProps) {
    const [activeTab, setActiveTab] = useState<
        'profile' | 'documents' | 'stalls'
    >('profile');
    const [imageZoomOpen, setImageZoomOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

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
        vendorId && loi && !isPhysicalLoi ? `/staff/vendors/${vendorId}/loi-file` : null;
    const loiUrl = isPhysicalLoi
        ? null
        : ((loi as any)?.file_url ??
          streamLoiUrl ??
          (rawLoiPath
              ? rawLoiPath.startsWith('http') || rawLoiPath.startsWith('/')
                  ? rawLoiPath
                  : `/storage/${rawLoiPath}`
              : null));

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

    const handleApprove = useCallback(() => {
        if (!vendor) return;
        ApprovalHandler.approveLetter(vendor, setIsProcessing, () =>
            window.location.reload(),
        );
    }, [vendor]);

    const handleReject = useCallback(
        () => RejectHandler.handleReject(() => setRejectDialogOpen(true)),
        [],
    );

    const handleRejectLetter = useCallback(
        (vendorData: vendor, reason: string) => {
            RejectHandler.rejectLetter(
                vendorData,
                reason,
                setIsProcessing,
                () => setRejectDialogOpen(false),
                () => window.location.reload(),
            );
        },
        [],
    );

    const handleTabClick = useCallback(
        (tabKey: 'profile' | 'documents' | 'stalls') => {
            setActiveTab(tabKey);
        },
        [],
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
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => handleTabClick(tab.key)}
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
                        </div>
                    </DialogHeader>

                    {/* ── Scrollable Body ── */}
                    <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                        {/* ═══ TAB 1: Profile ═══ */}
                        {activeTab === 'profile' && (
                            <ProfileTab
                                vendor={vendor}
                                approvalStatus={approvalStatus}
                                setActiveTab={handleTabClick}
                                fullName={fullName}
                            />
                        )}

                        {/* ═══ TAB 2: Documents ═══ */}
                        {activeTab === 'documents' && (
                            <DocumentTab
                                vendor={vendor}
                                approvalStatus={approvalStatus}
                                setIsProcessing={setIsProcessing}
                                handleApprove={handleApprove}
                                handleReject={handleReject}
                                setImageZoomOpen={setImageZoomOpen}
                                setRejectDialogOpen={setRejectDialogOpen}
                                isProcessing={isProcessing}
                                loiUrl={loiUrl}
                                qr_code={qr_code}
                                fullName={fullName}
                            />
                        )}

                        {/* ═══ TAB 3: Stalls ═══ */}
                        {activeTab === 'stalls' && (
                            <StallTabs vendor={vendor} />
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Image / Document Zoom — full screen on mobile */}
            <Dialog open={imageZoomOpen} onOpenChange={setImageZoomOpen}>
                <DialogContent
                    className="
                    !p-3 overflow-hidden border-none shadow-2xl
                    bg-white dark:bg-slate-950 flex items-center justify-center
                    !w-screen !max-w-none !h-[100dvh] !rounded-none !top-0 !left-0 !translate-x-0 !translate-y-0
                    sm:!w-[90vw] sm:!max-w-[900px] sm:!h-[90vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2
                "
                >
                    {loiUrl &&
                        (loiUrl.toLowerCase().includes('.pdf') ||
                        loi?.file_path?.toLowerCase().endsWith('.pdf') ||
                        loi?.file_name?.toLowerCase().endsWith('.pdf') ? (
                            <iframe
                                src={loiUrl}
                                title="Letter of Intent Document"
                                className="w-full h-full rounded-lg border-0"
                            />
                        ) : (
                            <img
                                src={loiUrl}
                                className="max-w-full max-h-full object-contain rounded-lg"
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
                        ))}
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
