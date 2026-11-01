import {
    AlertCircle,
    AlertTriangle,
    Check,
    CheckCircle2,
    Lock,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    approveLoi,
    approveProfile,
    resetLoiAttempts,
    sendBackLoi,
    sendBackProfile,
} from '@/actions/App/Http/Controllers/MarketSupervisor/VendorManagement/VendorReviewController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import type { vendor as VendorType } from '../type';

interface VendorReviewStepperProps {
    vendor: VendorType;
    activeTab: 'profile' | 'documents' | 'stalls';
    onTabChange: (tab: 'profile' | 'documents' | 'stalls') => void;
    onSuccess?: () => void;
}

export function VendorReviewStepper({
    vendor,
    activeTab,
    onTabChange,
    onSuccess,
}: VendorReviewStepperProps) {
    const rawStatus = (
        vendor?.approval_status ??
        vendor?.vendor?.approval_status ??
        'pending'
    ).toLowerCase();

    // Determine Step 1 status
    const isApproved = rawStatus === 'approved';
    const isProfileApproved = [
        'pending_loi_review',
        'loi_revision_required',
        'needs_in_person_visit',
        'approved',
    ].includes(rawStatus);

    const isProfileRevisionNeeded = rawStatus === 'profile_changes_required';
    const isLoiRevisionNeeded = rawStatus === 'loi_revision_required';
    const isNeedsInPerson = rawStatus === 'needs_in_person_visit';

    // Step 2 locked if step 1 is not approved
    const isStep2Locked = !isProfileApproved;

    // Dialog states
    const [actionModal, setActionModal] = useState<{
        open: boolean;
        type:
            | 'approve_profile'
            | 'send_back_profile'
            | 'approve_loi'
            | 'send_back_loi'
            | 'reset_loi'
            | null;
        title: string;
        description: string;
    }>({
        open: false,
        type: null,
        title: '',
        description: '',
    });

    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const vendorId =
        vendor?.vendor_id ??
        (vendor?.vendor as any)?.vendor_id ??
        vendor?.user_id;

    const handleConfirmAction = async () => {
        if (!vendorId) return;

        // Validation for notes on revision requests
        if (
            (actionModal.type === 'send_back_profile' ||
                actionModal.type === 'send_back_loi') &&
            notes.trim().length < 5
        ) {
            toast.error('Revision note is required (at least 5 characters).');
            return;
        }

        setIsSubmitting(true);
        try {
            let res;
            if (actionModal.type === 'approve_profile') {
                res = await fetch(approveProfile.url(vendorId), {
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
                    body: JSON.stringify({ notes }),
                });
            } else if (actionModal.type === 'send_back_profile') {
                res = await fetch(sendBackProfile.url(vendorId), {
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
                    body: JSON.stringify({ notes }),
                });
            } else if (actionModal.type === 'approve_loi') {
                res = await fetch(approveLoi.url(vendorId), {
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
                    body: JSON.stringify({ notes }),
                });
            } else if (actionModal.type === 'send_back_loi') {
                res = await fetch(sendBackLoi.url(vendorId), {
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
                    body: JSON.stringify({ notes }),
                });
            } else if (actionModal.type === 'reset_loi') {
                res = await fetch(resetLoiAttempts.url(vendorId), {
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
                    body: JSON.stringify({ notes }),
                });
            }

            const data = await res?.json();
            if (res?.ok && data?.success) {
                toast.success(data.message || 'Action executed successfully.');
                setActionModal({
                    open: false,
                    type: null,
                    title: '',
                    description: '',
                });
                setNotes('');
                if (onSuccess) {
                    onSuccess();
                } else {
                    window.location.reload();
                }
            } else {
                toast.error(
                    data?.message ||
                        data?.step ||
                        'Failed to execute review action.',
                );
            }
        } catch (error: any) {
            toast.error(error.message || 'An unexpected error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-6">
            {/* ── Stepper Navigation ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 sm:gap-4 flex-1">
                    {/* Step 1 Item */}
                    <button
                        type="button"
                        onClick={() => onTabChange('profile')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-left transition-all ${
                            activeTab === 'profile'
                                ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 shadow-2xs'
                                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100'
                        }`}
                    >
                        <div
                            className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                                isProfileApproved
                                    ? 'bg-emerald-500 text-white shadow-2xs'
                                    : isProfileRevisionNeeded
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-blue-600 text-white'
                            }`}
                        >
                            {isProfileApproved ? (
                                <Check size={14} className="stroke-[3]" />
                            ) : isProfileRevisionNeeded ? (
                                <AlertCircle size={14} />
                            ) : (
                                '1'
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    Step 1: Profile
                                </span>
                                {isProfileApproved ? (
                                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                        Approved
                                    </span>
                                ) : isProfileRevisionNeeded ? (
                                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                        Revision Needed
                                    </span>
                                ) : (
                                    <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400">
                                        In Review
                                    </span>
                                )}
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                Personal info & documents
                            </p>
                        </div>
                    </button>

                    {/* Step Divider / Connector */}
                    <div
                        className={`hidden sm:block h-0.5 w-6 sm:w-10 rounded-full transition-colors ${
                            isProfileApproved
                                ? 'bg-emerald-400 dark:bg-emerald-600'
                                : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                    />

                    {/* Step 2 Item */}
                    <button
                        type="button"
                        onClick={() => {
                            if (isStep2Locked) {
                                toast.info('Step 2 Locked', {
                                    description:
                                        'Please approve Step 1 (Profile) before reviewing the Letter of Intent.',
                                });
                            } else {
                                onTabChange('documents');
                            }
                        }}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-left transition-all ${
                            isStep2Locked
                                ? 'opacity-60 cursor-not-allowed bg-slate-100/50 dark:bg-slate-800/20 border-dashed border-slate-300 dark:border-slate-700'
                                : activeTab === 'documents'
                                  ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 shadow-2xs'
                                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100'
                        }`}
                    >
                        <div
                            className={`h-6 w-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                                isApproved
                                    ? 'bg-emerald-500 text-white shadow-2xs'
                                    : isNeedsInPerson
                                      ? 'bg-rose-500 text-white'
                                      : isLoiRevisionNeeded
                                        ? 'bg-amber-500 text-white'
                                        : isStep2Locked
                                          ? 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                                          : 'bg-blue-600 text-white'
                            }`}
                        >
                            {isApproved ? (
                                <Check size={14} className="stroke-[3]" />
                            ) : isStep2Locked ? (
                                <Lock size={12} />
                            ) : isNeedsInPerson ? (
                                <ShieldAlert size={14} />
                            ) : isLoiRevisionNeeded ? (
                                <RotateCcw size={13} />
                            ) : (
                                '2'
                            )}
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    Step 2: LOI Review
                                </span>
                                {isApproved ? (
                                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                        Approved
                                    </span>
                                ) : isNeedsInPerson ? (
                                    <span className="text-[10px] font-medium text-rose-600 dark:text-rose-400">
                                        Visit Required
                                    </span>
                                ) : isLoiRevisionNeeded ? (
                                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                        Revision Needed
                                    </span>
                                ) : isStep2Locked ? (
                                    <span className="text-[10px] font-medium text-slate-400">
                                        Locked
                                    </span>
                                ) : (
                                    <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400">
                                        Unlocked
                                    </span>
                                )}
                            </div>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {isStep2Locked
                                    ? 'Requires Step 1 approval'
                                    : 'Letter of Intent verification'}
                            </p>
                        </div>
                    </button>
                </div>

                {/* ── Contextual Stepper Actions ── */}
                <div className="flex items-center gap-2 shrink-0">
                    {/* Active in Step 1: Profile */}
                    {activeTab === 'profile' && !isApproved && (
                        <>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                    setActionModal({
                                        open: true,
                                        type: 'send_back_profile',
                                        title: 'Request Profile Changes',
                                        description:
                                            'Send this vendor profile back with specific instructions. The vendor will be notified and given access to update their profile.',
                                    })
                                }
                                className="h-8 text-xs border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                            >
                                <AlertCircle size={13} className="mr-1.5" />
                                Request Profile Changes
                            </Button>

                            <Button
                                size="sm"
                                onClick={() =>
                                    setActionModal({
                                        open: true,
                                        type: 'approve_profile',
                                        title: 'Approve Profile Step',
                                        description:
                                            'Verify and approve this vendor profile. This will unlock Step 2 (Letter of Intent review).',
                                    })
                                }
                                className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-2xs"
                            >
                                <Check
                                    size={13}
                                    className="mr-1.5 stroke-[3]"
                                />
                                {isProfileApproved
                                    ? 'Profile Approved'
                                    : 'Approve Profile (Unlock Step 2)'}
                            </Button>
                        </>
                    )}

                    {/* Active in Step 2: Documents (LOI) */}
                    {activeTab === 'documents' && !isApproved && (
                        <>
                            {isNeedsInPerson && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        setActionModal({
                                            open: true,
                                            type: 'reset_loi',
                                            title: 'Reset LOI Revision Attempts',
                                            description:
                                                'Grant the vendor an additional online submission attempt if they have clarified their requirements.',
                                        })
                                    }
                                    className="h-8 text-xs border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                                >
                                    <RotateCcw size={13} className="mr-1.5" />
                                    Reset Attempt Cap
                                </Button>
                            )}

                            {!isNeedsInPerson && (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={isStep2Locked}
                                    onClick={() =>
                                        setActionModal({
                                            open: true,
                                            type: 'send_back_loi',
                                            title: 'Request New LOI (Revision)',
                                            description:
                                                'Request a new Letter of Intent from this vendor. The old copy will be kept in audit history. The vendor can only upload a new LOI.',
                                        })
                                    }
                                    className="h-8 text-xs border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                                >
                                    <RotateCcw size={13} className="mr-1.5" />
                                    Request New LOI
                                </Button>
                            )}

                            <Button
                                size="sm"
                                disabled={isStep2Locked}
                                onClick={() =>
                                    setActionModal({
                                        open: true,
                                        type: 'approve_loi',
                                        title: 'Approve LOI & Finalize Vendor Activation',
                                        description:
                                            'This will approve the Letter of Intent and fully activate the vendor account. Both review steps will be completed.',
                                    })
                                }
                                className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-2xs"
                            >
                                <ShieldCheck size={13} className="mr-1.5" />
                                Approve LOI & Activate Vendor
                            </Button>
                        </>
                    )}

                    {isApproved && (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-xl">
                            <CheckCircle2
                                size={14}
                                className="text-emerald-500"
                            />
                            Vendor Fully Approved & Active
                        </div>
                    )}
                </div>
            </div>

            {/* Revision Note Banner if present */}
            {vendor?.rejection_reason && !isApproved && (
                <div className="mt-2.5 rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 text-xs flex items-start gap-2">
                    <AlertTriangle
                        size={14}
                        className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                        <span className="font-semibold text-amber-900 dark:text-amber-200 mr-1.5">
                            Active Revision Note:
                        </span>
                        <span className="text-amber-800 dark:text-amber-300">
                            {vendor.rejection_reason}
                        </span>
                    </div>
                </div>
            )}

            {/* ── Action Confirmation Dialog ── */}
            <Dialog
                open={actionModal.open}
                onOpenChange={(open) => {
                    if (!open) {
                        setActionModal({
                            open: false,
                            type: null,
                            title: '',
                            description: '',
                        });
                        setNotes('');
                    }
                }}
            >
                <DialogContent className="sm:max-w-[480px]">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                            {actionModal.title}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            {actionModal.description}
                        </DialogDescription>
                    </DialogHeader>

                    {/* Form Input for Notes */}
                    {(actionModal.type === 'send_back_profile' ||
                        actionModal.type === 'send_back_loi' ||
                        actionModal.type === 'reset_loi') && (
                        <div className="space-y-2 py-2">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Instructions / Reason for Note{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <Textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Explain clearly what changes the vendor needs to make..."
                                rows={3}
                                className="text-xs resize-none"
                            />
                            <p className="text-[11px] text-slate-400">
                                This will be displayed on the vendor's portal
                                and logged in the activity audit trail.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isSubmitting}
                            onClick={() =>
                                setActionModal({
                                    open: false,
                                    type: null,
                                    title: '',
                                    description: '',
                                })
                            }
                            className="text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isSubmitting}
                            onClick={handleConfirmAction}
                            className={`text-xs font-semibold ${
                                actionModal.type?.startsWith('approve')
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-amber-600 hover:bg-amber-700 text-white'
                            }`}
                        >
                            {isSubmitting ? 'Processing...' : 'Confirm Action'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
