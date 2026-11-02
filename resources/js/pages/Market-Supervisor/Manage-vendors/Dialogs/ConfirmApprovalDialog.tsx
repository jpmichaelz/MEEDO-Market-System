import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Calendar,
    Check,
    CheckCircle2,
    ExternalLink,
    FileText,
    HelpCircle,
    Loader2,
    Mail,
    Phone,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    Store,
    User,
    ZoomIn,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';

import {
    approveProfile,
    sendBackLoi,
} from '@/actions/App/Http/Controllers/MarketSupervisor/VendorManagement/VendorReviewController';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { vendor } from '../type';

interface ConfirmApprovalDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
    isApproving: boolean;
    onConfirm: (
        vendor: vendor,
        checked: boolean,
        onSuccess?: () => void,
        onError?: () => void,
    ) => void;
    onSuccess?: () => void;
}

export const ConfirmApprovalDialog: React.FC<ConfirmApprovalDialogProps> = ({
    open,
    onOpenChange,
    vendor,
    isApproving,
    onConfirm,
    onSuccess,
}) => {
    const [currentStep, setCurrentStep] = useState<1 | 2>(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isRevisionMode, setIsRevisionMode] = useState(false);
    const [revisionNotes, setRevisionNotes] = useState('');

    React.useEffect(() => {
        if (open) {
            const rawStatus = (
                vendor?.vendor?.approval_status ||
                vendor?.approval_status ||
                (vendor as any)?.status ||
                'pending'
            ).toLowerCase();
            const isStep1Done = [
                'pending_loi_review',
                'loi_revision_required',
                'needs_in_person_visit',
                'approved',
            ].includes(rawStatus);

            setCurrentStep(isStep1Done ? 2 : 1);
            setIsSubmitting(false);
            setIsRevisionMode(false);
            setRevisionNotes('');
        }
    }, [open, vendor]);

    const handleStep1Next = async () => {
        const rawStatus = (
            vendor?.vendor?.approval_status ||
            vendor?.approval_status ||
            (vendor as any)?.status ||
            'pending'
        ).toLowerCase();

        const isProfileAlreadyApproved = [
            'pending_loi_review',
            'loi_revision_required',
            'needs_in_person_visit',
            'approved',
        ].includes(rawStatus);

        if (isProfileAlreadyApproved) {
            setCurrentStep(2);
            return;
        }

        const targetId =
            vendor?.vendor_id ??
            (vendor?.vendor as any)?.vendor_id ??
            vendor?.user_id;

        if (!targetId) {
            toast.error('Unable to resolve vendor ID for review.');
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch(approveProfile.url(targetId), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                },
                body: JSON.stringify({
                    notes: 'Profile details and documents verified by supervisor.',
                }),
            });

            const data = await res.json();
            if (res.ok && data?.success) {
                if (vendor) {
                    if (vendor.vendor) {
                        vendor.vendor.approval_status = 'pending_loi_review';
                    }
                    vendor.approval_status = 'pending_loi_review';
                }
                toast.success(
                    'Step 1 (Profile) approved. Proceeding to LOI review.',
                );
                onSuccess?.();
                setCurrentStep(2);
            } else if (
                data?.message?.includes('already fully approved') ||
                data?.errors?.status?.[0]?.includes('already fully approved')
            ) {
                // If vendor is already approved, consider Step 1 done and advance to LOI step
                if (vendor) {
                    if (vendor.vendor) {
                        vendor.vendor.approval_status = 'approved';
                    }
                    vendor.approval_status = 'approved';
                }
                onSuccess?.();
                setCurrentStep(2);
            } else {
                toast.error(
                    data?.message ||
                        data?.errors?.step?.[0] ||
                        'Failed to approve profile step.',
                );
            }
        } catch (err: any) {
            toast.error(
                err?.message || 'Network error while approving profile step.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSendRevision = async () => {
        if (!vendor || revisionNotes.trim().length < 10) {
            toast.error(
                'Revision instructions must be at least 10 characters.',
            );
            return;
        }

        const targetId =
            vendor.vendor_id ??
            (vendor.vendor as any)?.vendor_id ??
            vendor.user_id;
        if (!targetId) return;

        setIsSubmitting(true);
        try {
            const res = await fetch(sendBackLoi.url(targetId), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                },
                body: JSON.stringify({ notes: revisionNotes.trim() }),
            });

            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success(
                    data.message || 'LOI revision requested successfully.',
                );
                if (vendor) {
                    if (vendor.vendor) {
                        vendor.vendor.approval_status = 'loi_revision_required';
                        vendor.vendor.rejection_reason = revisionNotes.trim();
                    }
                    vendor.approval_status = 'loi_revision_required';
                    vendor.rejection_reason = revisionNotes.trim();
                }
                onSuccess?.();
                onOpenChange(false);
                router.reload({
                    only: ['initialVendors', 'navigationBadges'],
                });
            } else {
                toast.error(
                    data?.message ||
                        data?.step ||
                        'Failed to request LOI revision.',
                );
            }
        } catch (err: any) {
            toast.error(
                err?.message || 'Network error while requesting revision.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const vendorName = useMemo(() => {
        if (!vendor) return 'Vendor';
        return (
            [
                vendor.vendor_first_name ??
                    vendor.vendor?.first_name ??
                    vendor.first_name ??
                    '',
                vendor.vendor_last_name ??
                    vendor.vendor?.last_name ??
                    vendor.last_name ??
                    '',
            ]
                .filter(Boolean)
                .join(' ')
                .trim() || 'Vendor'
        );
    }, [vendor]);

    const initials = useMemo(() => {
        return (
            vendorName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0].toUpperCase())
                .join('') || 'V'
        );
    }, [vendorName]);

    if (!vendor) return null;

    const email = vendor.email || vendor.vendor?.email || '—';
    const contact =
        vendor.contact_number || vendor.vendor?.contact_number || '—';
    const stallNumber =
        vendor.stall_number || vendor.vendor?.stall_number || null;
    const sectionName = vendor.section_name || null;
    const establishment = vendor.establishment || 'Balingasag Public Market';
    const vendorId =
        vendor.user_id ?? vendor.vendor_id ?? (vendor.vendor as any)?.vendor_id;
    const recordSource =
        (vendor as any)?.record_source ??
        (vendor.vendor as any)?.record_source ??
        'online_registration';

    const loi =
        vendor.letter_of_intent ??
        vendor.vendor?.letter_of_intent ??
        (vendor as any)?.letterOfIntent;
    const rawLoiPath = loi?.file_path;
    const isPhysicalLoi =
        rawLoiPath === 'physical_loi_on_file' ||
        (loi as any)?.is_physical === true ||
        loi?.file_name?.includes('Physical Paper LOI') ||
        loi?.file_name?.includes('Physical') ||
        recordSource === 'walk_in_digital';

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

    const isPdfLoi = Boolean(
        loiUrl &&
        (loiUrl.toLowerCase().includes('.pdf') ||
            loi?.file_path?.toLowerCase().endsWith('.pdf') ||
            loi?.file_name?.toLowerCase().endsWith('.pdf')),
    );

    const loiUploadDate = loi?.created_at
        ? new Date(loi.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    const registrationDate = vendor.created_at
        ? new Date(vendor.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    const formattedVendorId = String(vendor.user_id ?? vendorId ?? '').padStart(
        4,
        '0',
    );

    const handleProceed = () => {
        setIsSubmitting(true);
        onConfirm(
            vendor,
            isApproving,
            () => {
                setIsSubmitting(false);
                onSuccess?.();
                onOpenChange(false);
            },
            () => {
                setIsSubmitting(false);
            },
        );
    };

    const handleOpenLoiInNewTab = () => {
        if (loiUrl) {
            window.open(loiUrl, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    'p-0 gap-0 overflow-hidden border border-border/80 shadow-2xl rounded-2xl bg-card text-card-foreground transition-all duration-200',
                    'flex flex-col',
                    isApproving
                        ? 'h-[90vh] max-h-[90vh] sm:max-w-3xl'
                        : 'sm:max-w-lg',
                )}
            >
                {/* ── Integrated Modern Header & Flat Stepper ── */}
                <div
                    className={cn(
                        'px-6 py-3.5 border-b shrink-0 transition-colors flex flex-col items-center justify-center text-center',
                        isApproving
                            ? 'bg-amber-500/10 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-900/60'
                            : 'bg-destructive/5 dark:bg-destructive/10 border-destructive/20',
                    )}
                >
                    {isApproving ? (
                        <div className="flex flex-col items-center justify-center gap-2 max-w-md w-full">
                            {/* Title & Dynamic Step Subtitle */}
                            <div className="flex flex-col items-center justify-center text-center">
                                <DialogTitle className="text-base font-semibold tracking-tight text-foreground truncate">
                                    Review & Approve Vendor
                                </DialogTitle>
                                <DialogDescription className="text-xs text-amber-900/80 dark:text-amber-200/80 truncate mt-0.5 font-medium">
                                    {currentStep === 1
                                        ? 'Step 1: Verify vendor details & stall allocation'
                                        : 'Step 2: Inspect Letter of Intent document'}
                                </DialogDescription>
                            </div>

                            {/* Flat Uncontained Stepper with Icon Badges */}
                            <nav aria-label="Approval Steps" className="pt-1">
                                <ol className="flex items-center gap-2 sm:gap-3">
                                    {[
                                        {
                                            n: 1,
                                            label: 'Profile Details',
                                            icon: User,
                                        },
                                        {
                                            n: 2,
                                            label: 'Letter of Intent',
                                            icon: FileText,
                                        },
                                    ].map((s, i) => {
                                        const done = currentStep > s.n;
                                        const active = currentStep === s.n;
                                        const Icon = s.icon;
                                        return (
                                            <React.Fragment key={s.n}>
                                                {i > 0 && (
                                                    <li
                                                        aria-hidden
                                                        className={cn(
                                                            'h-0.5 w-8 sm:w-12 rounded-full transition-colors',
                                                            currentStep > 1
                                                                ? 'bg-amber-600 dark:bg-amber-500'
                                                                : 'bg-border',
                                                        )}
                                                    />
                                                )}
                                                <li>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (s.n === 1) {
                                                                setCurrentStep(
                                                                    1,
                                                                );
                                                            } else if (
                                                                s.n === 2
                                                            ) {
                                                                handleStep1Next();
                                                            }
                                                        }}
                                                        disabled={isSubmitting}
                                                        aria-current={
                                                            active
                                                                ? 'step'
                                                                : undefined
                                                        }
                                                        className="inline-flex items-center gap-2 cursor-pointer py-1 px-1 transition-all group disabled:cursor-not-allowed"
                                                    >
                                                        <span
                                                            className={cn(
                                                                'w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs transition-colors',
                                                                active
                                                                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                                                                    : done
                                                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                                                                      : 'bg-muted text-muted-foreground border border-border group-hover:text-foreground group-hover:border-foreground/40',
                                                            )}
                                                        >
                                                            {done ? (
                                                                <Check className="w-3.5 h-3.5" />
                                                            ) : (
                                                                <Icon className="w-3 h-3" />
                                                            )}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'text-xs transition-colors',
                                                                active
                                                                    ? 'font-bold text-foreground'
                                                                    : done
                                                                      ? 'font-semibold text-amber-800 dark:text-amber-300'
                                                                      : 'font-medium text-muted-foreground group-hover:text-foreground',
                                                            )}
                                                        >
                                                            {s.label}
                                                        </span>
                                                    </button>
                                                </li>
                                            </React.Fragment>
                                        );
                                    })}
                                </ol>
                            </nav>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center gap-1.5">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border bg-destructive/10 text-destructive border-destructive/25 shadow-xs mb-1">
                                <ShieldAlert className="w-5 h-5" />
                            </div>
                            <DialogTitle className="text-base font-semibold tracking-tight text-foreground truncate">
                                Revoke Vendor Approval
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground truncate">
                                Account access will be suspended immediately
                            </DialogDescription>
                        </div>
                    )}
                </div>
                {/* ── Dialog Body ── */}
                <div
                    className={cn(
                        'p-5 sm:p-6',
                        isApproving
                            ? 'flex-1 min-h-0 flex flex-col overflow-hidden'
                            : 'space-y-4',
                    )}
                >
                    {/* APPROVAL STEP 1: Profile Details */}
                    {isApproving && currentStep === 1 && (
                        <div className="flex-1 min-h-0 flex flex-col justify-center gap-4 animate-in fade-in-50 duration-150">
                            {/* Profile Header */}
                            <div className="flex items-center gap-4 p-4 rounded-xl border border-amber-300/80 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 shadow-2xs">
                                <Avatar className="h-13 w-13 rounded-xl border-2 border-amber-500/30 shrink-0 shadow-xs">
                                    <AvatarFallback className="bg-amber-600 text-white font-bold text-base rounded-xl">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-base font-semibold text-foreground tracking-tight truncate">
                                            {vendorName}
                                        </h3>
                                        <Badge
                                            variant="outline"
                                            className="text-[10px] px-2 py-0.5 h-5 gap-1 font-medium bg-background/90 border-amber-300/80 dark:border-amber-700 text-amber-800 dark:text-amber-300"
                                        >
                                            <User className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                                            Registered Vendor
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                                        {establishment}
                                    </p>
                                </div>
                            </div>

                            {/* Crisp 2-Column Info Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div className="p-3.5 rounded-xl border border-border/80 bg-muted/30 dark:bg-muted/20 flex items-center gap-3 transition-colors">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                                        <Mail className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                                            Email Address
                                        </span>
                                        <span className="font-semibold text-foreground truncate block mt-0.5">
                                            {email}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-3.5 rounded-xl border border-border/80 bg-muted/30 dark:bg-muted/20 flex items-center gap-3 transition-colors">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                                        <Phone className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                                            Contact Number
                                        </span>
                                        <span className="font-semibold text-foreground truncate block mt-0.5">
                                            {contact}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-3.5 rounded-xl border border-border/80 bg-muted/30 dark:bg-muted/20 flex items-center gap-3 transition-colors">
                                    <div
                                        className={cn(
                                            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border',
                                            stallNumber
                                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                                : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800',
                                        )}
                                    >
                                        <Store className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                                            Assigned Stall
                                        </span>
                                        <div className="mt-0.5">
                                            {stallNumber ? (
                                                <span className="font-semibold text-foreground truncate block">
                                                    Stall #{stallNumber}
                                                    {sectionName
                                                        ? ` (${sectionName})`
                                                        : ''}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                                    Pending Assignment
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="p-3.5 rounded-xl border border-border/80 bg-muted/30 dark:bg-muted/20 flex items-center gap-3 transition-colors">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                                        <Calendar className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                                            Registered Date
                                        </span>
                                        <span className="font-semibold text-foreground truncate block mt-0.5">
                                            {registrationDate || '—'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Informational Guidance Note */}
                            <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/40 p-3.5 text-xs text-amber-950 dark:text-amber-200 flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4" />
                                </div>
                                <span className="text-[11.5px] leading-relaxed">
                                    Profile details verified. Click{' '}
                                    <strong className="underline underline-offset-2">
                                        Next
                                    </strong>{' '}
                                    to inspect the Letter of Intent before
                                    issuing approval.
                                </span>
                            </div>
                        </div>
                    )}
                    {/* APPROVAL STEP 2: Letter of Intent */}
                    {isApproving && currentStep === 2 && (
                        <div className="flex-1 min-h-0 flex flex-col gap-3 animate-in fade-in-50 duration-150">
                            {/* Document Meta Row */}
                            <div className="flex items-center justify-between gap-2 px-0.5">
                                <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                    <span className="text-xs font-semibold text-foreground truncate">
                                        Letter of Intent Document
                                    </span>
                                    {loiUploadDate && (
                                        <span className="text-[11px] text-muted-foreground shrink-0">
                                            • Uploaded {loiUploadDate}
                                        </span>
                                    )}
                                </div>

                                {loiUrl && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleOpenLoiInNewTab}
                                        className="h-7 text-xs px-2.5 rounded-lg flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                                    >
                                        <ExternalLink className="w-3 h-3" />
                                        <span>Open Full Document</span>
                                    </Button>
                                )}
                            </div>

                            {/* Document Preview Box */}
                            <div className="flex-1 min-h-0 rounded-xl border border-border/80 bg-muted/20 overflow-hidden flex items-center justify-center relative">
                                {isPhysicalLoi ? (
                                    <div className="text-center p-6 space-y-2.5 max-w-xs">
                                        <div className="w-11 h-11 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                                            <ShieldCheck className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="text-xs font-semibold text-foreground">
                                                Physical Hardcopy on File
                                            </h4>
                                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                Signed hardcopy Letter of Intent
                                                was filed directly with the
                                                MEEDO Market Office.
                                            </p>
                                        </div>
                                    </div>
                                ) : loiUrl ? (
                                    isPdfLoi ? (
                                        <iframe
                                            src={loiUrl}
                                            title="Letter of Intent Document"
                                            className="w-full h-full border-0 bg-white"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center overflow-hidden bg-muted/10 group relative p-2">
                                            <img
                                                src={loiUrl}
                                                alt="Letter of Intent"
                                                className="max-h-full max-w-full object-contain rounded-md"
                                                onError={(e) => {
                                                    if (vendorId) {
                                                        const target =
                                                            e.currentTarget;
                                                        const fallback = `/staff/vendors/${vendorId}/loi-file`;
                                                        if (
                                                            !target.src.includes(
                                                                '/staff/vendors/',
                                                            )
                                                        ) {
                                                            target.src =
                                                                fallback;
                                                        }
                                                    }
                                                }}
                                            />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={
                                                        handleOpenLoiInNewTab
                                                    }
                                                    className="gap-1.5 text-xs shadow-md"
                                                >
                                                    <ZoomIn className="w-3.5 h-3.5" />
                                                    <span>Open Large</span>
                                                </Button>
                                            </div>
                                        </div>
                                    )
                                ) : (
                                    <div className="text-center p-6 space-y-1 text-muted-foreground">
                                        <HelpCircle className="w-7 h-7 mx-auto mb-1 text-muted-foreground/60" />
                                        <p className="text-xs font-semibold text-foreground">
                                            No Digital Document
                                        </p>
                                        <p className="text-[11px] text-muted-foreground max-w-xs">
                                            Applicant has not attached a digital
                                            Letter of Intent file.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Revision Input Box or Activation Impact Note */}
                            {isRevisionMode ? (
                                <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/40 p-3.5 text-xs space-y-2">
                                    <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-200">
                                        <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                        <span>Request LOI Revision</span>
                                    </div>
                                    <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                                        Specify what needs correction in this
                                        Letter of Intent. The vendor will be
                                        notified and given access to upload a
                                        revised copy.
                                    </p>
                                    <textarea
                                        value={revisionNotes}
                                        onChange={(e) =>
                                            setRevisionNotes(e.target.value)
                                        }
                                        placeholder="Explain clearly what needs to be corrected (minimum 10 characters)..."
                                        className="w-full min-h-[80px] p-2.5 text-xs bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 resize-none"
                                        maxLength={500}
                                    />
                                    <div className="flex justify-between items-center text-[10px]">
                                        <span
                                            className={
                                                revisionNotes.trim().length < 10
                                                    ? 'text-amber-600 font-medium'
                                                    : 'text-emerald-600 font-semibold'
                                            }
                                        >
                                            {revisionNotes.trim().length < 10
                                                ? `${revisionNotes.trim().length}/10 chars minimum`
                                                : 'Meets requirement'}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {revisionNotes.length} / 500
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-muted-foreground space-y-1">
                                    <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300">
                                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                                        <span>Immediate Impact</span>
                                    </div>
                                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                                        Approval activates{' '}
                                        <strong className="text-foreground">
                                            {vendorName}
                                        </strong>
                                        's login credentials and confirms stall
                                        allocation in MEEDO records.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* REVOCATION MODE */}
                    {!isApproving && (
                        <div className="flex-1 min-h-0 flex flex-col justify-center gap-4 animate-in fade-in-50 duration-150">
                            <div className="rounded-xl border border-destructive/20 bg-destructive/5 dark:bg-destructive/10 p-4 flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                                <div className="space-y-1">
                                    <h4 className="text-xs font-semibold text-foreground">
                                        Revoke access for {vendorName}?
                                    </h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Revoking approval immediately disables
                                        vendor portal access and pauses stall
                                        operations until manually re-approved.
                                    </p>
                                </div>
                            </div>

                            {/* Vendor Summary Card */}
                            <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 text-xs space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-muted-foreground">
                                        Vendor
                                    </span>
                                    <span className="font-semibold text-foreground">
                                        {vendorName}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center border-t border-border/40 pt-2">
                                    <span className="text-muted-foreground">
                                        Email
                                    </span>
                                    <span className="text-foreground">
                                        {email}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center border-t border-border/40 pt-2">
                                    <span className="text-muted-foreground">
                                        Assigned Stall
                                    </span>
                                    <span className="font-medium text-foreground">
                                        {stallNumber
                                            ? `Stall #${stallNumber}`
                                            : 'Unassigned'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Dialog Footer ── */}
                <div className="shrink-0 px-6 py-3.5 border-t border-border/60 bg-muted/30 flex items-center justify-between gap-3">
                    {/* Left button */}
                    <div>
                        {isApproving && currentStep === 2 && !isRevisionMode ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={() => setCurrentStep(1)}
                                className="h-8.5 rounded-lg px-3.5 text-xs font-medium gap-1.5"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </Button>
                        ) : isRevisionMode ? (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={() => {
                                    setIsRevisionMode(false);
                                    setRevisionNotes('');
                                }}
                                className="h-8.5 rounded-lg px-3.5 text-xs font-medium"
                            >
                                Cancel Revision
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={() => onOpenChange(false)}
                                className="h-8.5 rounded-lg px-3.5 text-xs font-medium"
                            >
                                Cancel
                            </Button>
                        )}
                    </div>

                    {/* Right button */}
                    <div className="flex items-center gap-2">
                        {isApproving && currentStep === 1 && (
                            <Button
                                type="button"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={handleStep1Next}
                                className="h-8.5 rounded-lg px-4 text-xs font-semibold gap-1.5 bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-colors cursor-pointer"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        <span>Approving Profile...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Next: Review LOI</span>
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </>
                                )}
                            </Button>
                        )}

                        {isApproving && currentStep === 2 && isRevisionMode && (
                            <Button
                                type="button"
                                size="sm"
                                disabled={
                                    isSubmitting ||
                                    revisionNotes.trim().length < 10
                                }
                                onClick={handleSendRevision}
                                className="h-8.5 rounded-lg px-4 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white transition-colors gap-1.5 shadow-xs"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        <span>Sending Request...</span>
                                    </>
                                ) : (
                                    <>
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        <span>Send Revision Request</span>
                                    </>
                                )}
                            </Button>
                        )}

                        {isApproving &&
                            currentStep === 2 &&
                            !isRevisionMode && (
                                <>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={isSubmitting}
                                        onClick={() => setIsRevisionMode(true)}
                                        className="h-8.5 rounded-lg px-3 text-xs font-medium border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 gap-1.5"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        <span>Request Revision</span>
                                    </Button>

                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={isSubmitting}
                                        onClick={handleProceed}
                                        className="h-8.5 rounded-lg px-4 text-xs font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors gap-1.5 shadow-xs"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                <span>Approving...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                <span>Approve Vendor</span>
                                            </>
                                        )}
                                    </Button>
                                </>
                            )}

                        {!isApproving && (
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={isSubmitting}
                                onClick={handleProceed}
                                className="h-8.5 rounded-lg px-4 text-xs font-medium transition-colors gap-1.5"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        <span>Revoking...</span>
                                    </>
                                ) : (
                                    <>
                                        <ShieldAlert className="w-3.5 h-3.5" />
                                        <span>Revoke Approval</span>
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
