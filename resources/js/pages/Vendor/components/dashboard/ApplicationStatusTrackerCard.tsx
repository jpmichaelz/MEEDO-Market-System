import {
    AlertTriangle,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Dices,
    FileText,
    Info,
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

    // Calculate current step index (0: Submitted, 1: Under Review, 2: Selection/Raffle, 3: Approved)
    const currentStepIndex = (() => {
        if (statusDetails.application_status === 'approved') return 3;
        if (statusDetails.has_conflict) return 2;
        if (statusDetails.application_status === 'under_review') return 1;
        return 1; // When status is 'submitted' or 'pending', Step 0 is done and Step 1 is in progress
    })();

    const steps = [
        {
            label: 'Submitted',
            desc: statusDetails.submitted_at
                ? new Date(statusDetails.submitted_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                  })
                : 'Application received',
            icon: FileText,
        },
        {
            label: 'Under Review',
            desc: 'MEEDO verification',
            icon: Search,
        },
        {
            label: statusDetails.has_conflict ? 'Raffle Draw' : 'Selection',
            desc: statusDetails.has_conflict
                ? statusDetails.scheduled_raffle_at
                    ? 'Draw scheduled'
                    : 'Raffle required'
                : 'Stall check',
            icon: statusDetails.has_conflict ? Dices : Store,
        },
        {
            label: 'Approved',
            desc: 'Ready for lease',
            icon: Sparkles,
        },
    ];

    const isConflictActive = currentStepIndex === 2 && statusDetails.has_conflict;

    const getStatusBadge = () => {
        if (statusDetails.has_conflict) {
            if (statusDetails.scheduled_raffle_at) {
                return (
                    <span className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Raffle Scheduled
                    </span>
                );
            }
            return (
                <span className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Raffle Required
                </span>
            );
        }
        if (statusDetails.application_status === 'under_review') {
            return (
                <span className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                    Under Review
                </span>
            );
        }
        return (
            <span className="w-fit inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Submitted
            </span>
        );
    };

    return (
        <div className="bg-slate-50 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-xs space-y-6">
            {isRejectedOrCancelled ? (
                <div className="bg-red-50/70 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl p-4 sm:p-5 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border border-red-200/60 dark:border-red-800/50 shrink-0">
                                <XCircle className="w-5 h-5" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="font-bold text-sm sm:text-base text-red-900 dark:text-red-200 flex items-center gap-2">
                                    <span>Application Not Selected</span>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-200 text-red-800 dark:bg-red-900/80 dark:text-red-200 uppercase">
                                        Cancelled
                                    </span>
                                </h3>
                                <p className="text-xs sm:text-sm text-red-800/90 dark:text-red-300/90 leading-relaxed font-medium">
                                    Your application for Stall #{statusDetails.stall_number} ({statusDetails.establishment_name}) was not selected as another applicant was chosen. You can clear this application notice to apply for another available stall.
                                </p>
                            </div>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isDismissing}
                            onClick={() => onDismissCancelledApplication(statusDetails.application_id)}
                            className="bg-white dark:bg-slate-900 border-red-300 hover:bg-red-100 text-red-700 dark:text-red-300 text-xs font-bold h-9 px-4 rounded-lg shrink-0 self-start sm:self-center cursor-pointer"
                        >
                            {isDismissing ? 'Dismissing...' : 'Dismiss & Apply for Another Stall'}
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-zinc-800 pb-4">
                        <div className="space-y-0.5">
                            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                Stall Application Status
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 font-medium flex items-center gap-1.5">
                                <span>Applied for</span>
                                <span className="font-semibold text-slate-700 dark:text-zinc-200">
                                    Stall #{statusDetails.stall_number}
                                </span>
                                {statusDetails.establishment_name && (
                                    <>
                                        <span className="text-slate-300 dark:text-zinc-600">•</span>
                                        <span>{statusDetails.establishment_name}</span>
                                    </>
                                )}
                            </p>
                        </div>
                        {getStatusBadge()}
                    </div>

                    {/* Stepper Tracker */}
                    <div className="py-3 px-1 sm:px-4">
                        <div className="relative w-full max-w-2xl mx-auto">
                            {/* Track Container (mathematically anchored from center of step 0 (12.5%) to step 3 (87.5%)) */}
                            <div className="absolute left-[12.5%] right-[12.5%] top-4 sm:top-5 -translate-y-1/2 h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full z-0 overflow-hidden">
                                {/* Active Progress Bar */}
                                <div
                                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                                        isConflictActive
                                            ? 'bg-gradient-to-r from-blue-600 via-blue-500 to-amber-500'
                                            : 'bg-gradient-to-r from-blue-600 to-blue-500'
                                    }`}
                                    style={{
                                        width: `${(currentStepIndex / (steps.length - 1)) * 100}%`,
                                    }}
                                />
                            </div>

                            {/* Steps Grid */}
                            <div className="grid grid-cols-4 gap-1 sm:gap-3 relative z-10">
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
                                            {/* Step Circle Node */}
                                            <div
                                                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 relative ${
                                                    isCompleted
                                                        ? 'bg-blue-600 text-white shadow-xs ring-4 ring-blue-50 dark:ring-blue-950/40'
                                                        : isActive
                                                          ? isStepConflict
                                                              ? 'bg-amber-500 text-white shadow-md ring-4 ring-amber-100 dark:ring-amber-950/60 border-2 border-amber-400'
                                                              : 'bg-white dark:bg-zinc-900 border-2 border-blue-600 text-blue-600 dark:text-blue-400 shadow-md ring-4 ring-blue-100 dark:ring-blue-950/60'
                                                          : 'bg-slate-50 dark:bg-zinc-800/80 border-2 border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500'
                                                }`}
                                            >
                                                {isCompleted ? (
                                                    <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
                                                ) : isActive ? (
                                                    <StepIcon
                                                        className={`w-4 h-4 sm:w-5 sm:h-5 ${
                                                            isStepConflict ? 'animate-bounce' : ''
                                                        }`}
                                                    />
                                                ) : (
                                                    <span className="text-xs sm:text-sm font-bold">
                                                        {idx + 1}
                                                    </span>
                                                )}

                                                {/* Pulsing indicator dot on active step */}
                                                {isActive && !isStepConflict && (
                                                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-600" />
                                                    </span>
                                                )}
                                            </div>

                                            {/* Step Labels */}
                                            <div className="mt-2.5 space-y-0.5 flex flex-col items-center">
                                                <span
                                                    className={`block text-[11px] sm:text-xs tracking-tight transition-colors ${
                                                        isActive
                                                            ? isStepConflict
                                                                ? 'font-bold text-amber-600 dark:text-amber-400'
                                                                : 'font-bold text-blue-600 dark:text-blue-400'
                                                            : isCompleted
                                                              ? 'font-semibold text-slate-800 dark:text-zinc-200'
                                                              : 'font-medium text-slate-400 dark:text-zinc-500'
                                                    }`}
                                                >
                                                    {step.label}
                                                </span>
                                                <span className="hidden sm:block text-[10px] text-slate-500 dark:text-zinc-400 leading-tight max-w-[110px]">
                                                    {step.desc}
                                                </span>

                                                {/* Micro Status Badge on Mobile/Compact */}
                                                {isActive && (
                                                    <span
                                                        className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-semibold sm:hidden ${
                                                            isStepConflict
                                                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                                                : 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                                                        }`}
                                                    >
                                                        Current
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Conflict Info / Scheduled Event Card */}
                    {statusDetails.has_conflict && (
                        <>
                            {statusDetails.scheduled_raffle_at ? (
                                <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/30 shadow-xs overflow-hidden">
                                    <div className="p-4 sm:p-5 md:p-6">
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400">
                                                <Dices className="h-5 w-5 sm:h-6 sm:w-6" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h4 className="text-sm sm:text-base md:text-lg font-bold text-slate-900 dark:text-white">
                                                        Raffle Scheduled
                                                    </h4>
                                                    <span className="inline-flex items-center rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                                                        Scheduled
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                                                    Stall #{statusDetails.stall_number}
                                                    {statusDetails.establishment_name && (
                                                        <>
                                                            <span className="mx-1.5 text-slate-300 dark:text-zinc-600">•</span>
                                                            {statusDetails.establishment_name}
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 sm:mt-6">
                                            <h5 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                                                Your application is waiting for the raffle.
                                            </h5>
                                            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                                                Several vendors applied for this stall. The Market Supervisor will conduct the raffle to determine the winner.
                                            </p>
                                        </div>

                                        {/* Countdown */}
                                        <div className="mt-4">
                                            <div className="flex items-center justify-between rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 px-3.5 py-3 sm:px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                                    <div>
                                                        <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                                                            Raffle starts in
                                                        </p>
                                                        <p className="mt-0.5 text-sm sm:text-base font-bold text-amber-950 dark:text-amber-200">
                                                            {getRaffleCountdown(statusDetails.scheduled_raffle_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Date & Time */}
                                        <div className="mt-4 rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-800/60 p-4 shadow-2xs">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400">
                                                    <Calendar className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                                                        Raffle date & time
                                                    </p>
                                                    <p className="mt-1 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                                        {new Date(statusDetails.scheduled_raffle_at).toLocaleString('en-US', {
                                                            weekday: 'long',
                                                            month: 'long',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                    </p>
                                                    <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-300">
                                                        {new Date(statusDetails.scheduled_raffle_at).toLocaleString('en-US', {
                                                            hour: 'numeric',
                                                            minute: '2-digit',
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Calendar Button */}
                                        <div className="mt-4">
                                            <a
                                                href={getGoogleCalendarUrl(
                                                    statusDetails.scheduled_raffle_at,
                                                    statusDetails.stall_number,
                                                    statusDetails.establishment_name,
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block w-full"
                                            >
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="h-11 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-xs transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
                                                >
                                                    <Calendar className="h-4 w-4" /> Add to Google Calendar
                                                </Button>
                                            </a>
                                        </div>

                                        {/* Helpful Information */}
                                        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 px-3.5 py-3">
                                            <div className="mt-0.5 shrink-0">
                                                <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <p className="text-xs leading-5 text-slate-600 dark:text-zinc-400 font-medium">
                                                The Market Supervisor will conduct the raffle at the scheduled time. You will be notified once the result is available.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/20 dark:bg-zinc-800/30 shadow-xs overflow-hidden">
                                    <div className="p-4 sm:p-5 md:p-6">
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 text-amber-600 dark:text-amber-400">
                                                <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h4 className="text-sm sm:text-base md:text-lg font-bold text-slate-900 dark:text-white">
                                                        Raffle Required
                                                    </h4>
                                                    <span className="inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60">
                                                        Waiting
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                                                    Stall #{statusDetails.stall_number}
                                                    {statusDetails.establishment_name && (
                                                        <>
                                                            <span className="mx-1.5 text-slate-300 dark:text-zinc-600">•</span>
                                                            {statusDetails.establishment_name}
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 sm:mt-6">
                                            <h5 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                                                Several vendors applied for this stall.
                                            </h5>
                                            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                                                A raffle is required to determine who will receive the stall. Your application is still active while waiting for the raffle.
                                            </p>
                                        </div>

                                        <div className="mt-4 rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white dark:bg-zinc-800/60 p-4 shadow-2xs">
                                            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                                                What happens next?
                                            </p>
                                            <div className="mt-3 space-y-3">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                                        1
                                                    </div>
                                                    <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600 dark:text-zinc-300">
                                                        The Market Supervisor schedules the raffle.
                                                    </p>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                                        2
                                                    </div>
                                                    <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600 dark:text-zinc-300">
                                                        The raffle is conducted to select the winner.
                                                    </p>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                                        3
                                                    </div>
                                                    <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600 dark:text-zinc-300">
                                                        You will be notified once the raffle result is available.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-3 border border-amber-200/80 dark:border-amber-900/50">
                                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                                            <p className="text-xs leading-5 text-amber-800 dark:text-amber-300 font-medium">
                                                The raffle schedule has not been announced yet. Please check your application status again later.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
