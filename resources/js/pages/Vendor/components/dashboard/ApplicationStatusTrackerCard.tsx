import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Calendar,
    Check,
    Clock,
    Dices,
    FileText,
    Search,
    Sparkles,
    Store,
    XCircle,
} from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';

interface ApplicationStatusTrackerCardProps {
    statusDetails: any;
    isDismissing: boolean;
    onDismissCancelledApplication: (applicationId?: number) => void;
    getRaffleCountdown: (scheduledAt: string) => string | null;
    getGoogleCalendarUrl: (
        scheduledAt: string,
        stallNumber: string,
        establishmentName: string,
    ) => string;
}

export default function ApplicationStatusTrackerCard({
    statusDetails,
    isDismissing,
    onDismissCancelledApplication,
    getRaffleCountdown,
    getGoogleCalendarUrl,
}: ApplicationStatusTrackerCardProps) {
    if (!statusDetails) return null;

    const isRejectedOrCancelled =
        statusDetails.application_status === 'cancelled' ||
        statusDetails.application_status === 'rejected';

    const establishmentDisplay = statusDetails.establishment_name
        ? statusDetails.establishment_name
              .replace(/_/g, ' ')
              .replace(/\b\w/g, (c: string) => c.toUpperCase())
        : 'Meedo Market';

    // Calculate current step index (0: Submitted, 1: Under Review, 2: Selection/Raffle, 3: Approved)
    const currentStepIndex = (() => {
        if (statusDetails.application_status === 'approved') return 3;
        if (statusDetails.has_conflict) return 2;
        if (statusDetails.application_status === 'under_review') return 1;
        return 0;
    })();

    const steps = [
        {
            label: 'Submitted',
            desc: statusDetails.submitted_at
                ? new Date(statusDetails.submitted_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                  })
                : 'Received',
            icon: FileText,
        },
        {
            label: 'Under Review',
            desc: 'MEEDO Verification',
            icon: Search,
        },
        {
            label: statusDetails.has_conflict ? 'Raffle Draw' : 'Stall Selection',
            desc: statusDetails.has_conflict
                ? statusDetails.scheduled_raffle_at
                    ? 'Draw Scheduled'
                    : 'Raffle Required'
                : 'Allocation Check',
            icon: statusDetails.has_conflict ? Dices : Store,
        },
        {
            label: 'Approved',
            desc: 'Ready for Lease',
            icon: Sparkles,
        },
    ];

    const isConflictActive = currentStepIndex === 2 && statusDetails.has_conflict;

    const getStatusBadge = () => {
        if (statusDetails.has_conflict) {
            if (statusDetails.scheduled_raffle_at) {
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Raffle Scheduled
                    </span>
                );
            }
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Raffle Required
                </span>
            );
        }
        if (statusDetails.application_status === 'under_review') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                    Under Review
                </span>
            );
        }
        if (statusDetails.application_status === 'approved') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/15 border border-teal-500/30 text-teal-700 dark:text-teal-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                    Approved
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-500/15 border border-slate-500/30 text-slate-700 dark:text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Submitted
            </span>
        );
    };

    return (
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-50/90 via-indigo-50/45 to-sky-50/75 dark:from-[#0B132B] dark:via-[#111B38] dark:to-[#0A0F1D] border border-blue-200/90 dark:border-blue-900/60 rounded-xl sm:rounded-2xl p-3.5 sm:p-4.5 shadow-xs space-y-3.5 transition-all">
            {/* Modern Top Accent Gradient */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-teal-400" />

            {isRejectedOrCancelled ? (
                <div className="bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 rounded-xl p-3 sm:p-3.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                            <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 shrink-0">
                                <XCircle className="w-4.5 h-4.5" />
                            </div>
                            <div className="space-y-0.5">
                                <h3 className="font-bold text-xs sm:text-sm text-rose-900 dark:text-rose-200 flex items-center gap-2">
                                    <span>Application Not Selected</span>
                                    <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-rose-200 text-rose-800 dark:bg-rose-900/80 dark:text-rose-200 uppercase">
                                        {statusDetails.application_status === 'rejected' ? 'Rejected' : 'Not Selected'}
                                    </span>
                                </h3>
                                <p className="text-[11px] sm:text-xs text-rose-800/90 dark:text-rose-300/90 font-medium">
                                    Your application for Stall #{statusDetails.stall_number} ({establishmentDisplay}) was not selected. You can browse and apply for other available stalls.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                            <Link href="/vendor/rental-application">
                                <Button
                                    type="button"
                                    size="sm"
                                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold h-8 px-3.5 rounded-lg cursor-pointer"
                                >
                                    Browse Available Stalls
                                </Button>
                            </Link>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isDismissing}
                                onClick={() => onDismissCancelledApplication(statusDetails.application_id)}
                                className="bg-white dark:bg-zinc-800 border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold h-8 px-2.5 rounded-lg cursor-pointer"
                            >
                                {isDismissing ? 'Clearing...' : 'Dismiss'}
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {/* Compact Modern Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-200/70 dark:border-blue-900/50 pb-2.5">
                        <div className="flex items-center gap-2.5">
                            <div className="p-1.5 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 shrink-0 shadow-2xs">
                                <Store className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                    Stall Application Progress
                                </h3>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                                    Applied for <span className="font-semibold text-slate-800 dark:text-slate-100">Stall #{statusDetails.stall_number}</span> • <span className="text-slate-700 dark:text-slate-200">{establishmentDisplay}</span>
                                </p>
                            </div>
                        </div>
                        <div className="self-start sm:self-auto">
                            {getStatusBadge()}
                        </div>
                    </div>

                    {/* Compact Modern Horizontal Stepper */}
                    <div className="pt-1.5 pb-1 px-1 sm:px-3">
                        <div className="relative w-full max-w-xl mx-auto">
                            {/* Track line anchored through centers of step nodes */}
                            <div className="absolute left-[12.5%] right-[12.5%] top-3.5 -translate-y-1/2 h-1 bg-blue-200/70 dark:bg-slate-800 rounded-full z-0 overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                                        isConflictActive
                                            ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-amber-500'
                                            : 'bg-gradient-to-r from-blue-600 to-indigo-500'
                                    }`}
                                    style={{
                                        width: `${(currentStepIndex / (steps.length - 1)) * 100}%`,
                                    }}
                                />
                            </div>

                            {/* Steps Grid */}
                            <div className="grid grid-cols-4 gap-1 relative z-10">
                                {steps.map((step, idx) => {
                                    const isCompleted = idx < currentStepIndex;
                                    const isActive = idx === currentStepIndex;
                                    const isStepConflict = idx === 2 && statusDetails.has_conflict;
                                    const StepIcon = step.icon;

                                    return (
                                        <div
                                            key={idx}
                                            className="flex flex-col items-center text-center group"
                                        >
                                            {/* Step Circle Node - Compact */}
                                            <div
                                                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all duration-200 relative ${
                                                    isCompleted
                                                        ? 'bg-blue-600 text-white shadow-2xs'
                                                        : isActive
                                                          ? isStepConflict
                                                              ? 'bg-amber-500 text-white shadow-xs ring-3 ring-amber-500/30'
                                                              : 'bg-white dark:bg-slate-900 border-2 border-blue-600 text-blue-600 dark:text-blue-400 shadow-xs ring-3 ring-blue-500/20'
                                                          : 'bg-slate-100 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                                                }`}
                                            >
                                                {isCompleted ? (
                                                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                                ) : isActive ? (
                                                    <StepIcon className="w-3.5 h-3.5" />
                                                ) : (
                                                    <span className="text-[11px] font-bold">
                                                        {idx + 1}
                                                    </span>
                                                )}

                                                {/* Micro Pulse Dot on Active Step */}
                                                {isActive && !isStepConflict && (
                                                    <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600" />
                                                    </span>
                                                )}
                                            </div>

                                            {/* Step Labels */}
                                            <div className="mt-1.5 space-y-0.5 flex flex-col items-center">
                                                <span
                                                    className={`block text-[10px] sm:text-[11px] font-bold tracking-tight ${
                                                        isActive
                                                            ? isStepConflict
                                                                ? 'text-amber-600 dark:text-amber-400'
                                                                : 'text-blue-600 dark:text-blue-400'
                                                            : isCompleted
                                                              ? 'text-slate-800 dark:text-slate-200'
                                                              : 'text-slate-400 dark:text-slate-500'
                                                    }`}
                                                >
                                                    {step.label}
                                                </span>
                                                <span className="hidden sm:block text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                                                    {step.desc}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Compact Conflict Notification Strip (Only shown when multiple applicants exist) */}
                    {statusDetails.has_conflict && !statusDetails.scheduled_raffle_at && (
                        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs">
                            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            <p className="text-[11px] sm:text-xs font-medium leading-tight">
                                Multiple vendors applied for Stall #{statusDetails.stall_number}. A digital raffle will be scheduled shortly by the Market Supervisor.
                            </p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
