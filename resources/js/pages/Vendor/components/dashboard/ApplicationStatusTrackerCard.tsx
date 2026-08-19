import { AlertTriangle, Calendar, Check, Clock, Dices, Info, XCircle } from 'lucide-react';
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

    return (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-2xs space-y-5">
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
                <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-zinc-800 pb-3">
                        <div className="space-y-0.5">
                            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                Stall Application Status
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
                                Applied for Stall #{statusDetails.stall_number} ({statusDetails.establishment_name})
                            </p>
                        </div>
                        <span className="w-fit px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-400">
                            Under Review
                        </span>
                    </div>

                    {/* Stepper Tracker */}
                    <div className="py-4">
                        <div className="relative flex items-center justify-between w-full max-w-xl mx-auto">
                            {/* Stepper connector line */}
                            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-100 dark:bg-zinc-800 z-0" />
                            <div
                                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 transition-all duration-500 z-0"
                                style={{
                                    width: statusDetails.has_conflict
                                        ? '66%'
                                        : statusDetails.application_status === 'under_review'
                                          ? '33%'
                                          : '0%',
                                }}
                            />

                            {/* Steps */}
                            {[
                                { label: 'Submitted', desc: 'Received' },
                                { label: 'Under Review', desc: 'Verifying info' },
                                {
                                    label: 'Selection',
                                    desc: statusDetails.has_conflict
                                        ? statusDetails.scheduled_raffle_at
                                            ? 'Raffle Scheduled'
                                            : 'Raffle Required'
                                        : 'Stall check',
                                },
                                { label: 'Approved', desc: 'Ready for lease' },
                            ].map((step, idx) => {
                                const isCompleted =
                                    idx <
                                    (statusDetails.has_conflict
                                        ? 2
                                        : statusDetails.application_status === 'under_review'
                                          ? 1
                                          : 0);
                                const isActive =
                                    idx ===
                                    (statusDetails.has_conflict
                                        ? 2
                                        : statusDetails.application_status === 'under_review'
                                          ? 1
                                          : 0);
                                const isConflictState =
                                    idx === 2 && statusDetails.has_conflict;

                                return (
                                    <div
                                        key={idx}
                                        className="flex flex-col items-center text-center space-y-1.5 z-10 relative"
                                    >
                                        <div
                                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                                                isCompleted
                                                    ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                                                    : isActive
                                                      ? isConflictState
                                                          ? 'bg-amber-500 border-amber-500 text-white animate-pulse'
                                                          : 'bg-white dark:bg-zinc-900 border-blue-600 text-blue-600 shadow-sm'
                                                      : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-400'
                                            }`}
                                        >
                                            {isCompleted ? (
                                                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                                            ) : (
                                                <span className="text-xs font-bold">{idx + 1}</span>
                                            )}
                                        </div>
                                        <div>
                                            <span
                                                className={`block text-[11px] sm:text-xs font-bold ${
                                                    isActive
                                                        ? 'text-blue-600 dark:text-blue-400'
                                                        : 'text-slate-500 dark:text-gray-400'
                                                }`}
                                            >
                                                {step.label}
                                            </span>
                                            <span className="hidden sm:block text-[9px] text-slate-400 dark:text-slate-500 max-w-[100px]">
                                                {step.desc}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Conflict Info / Scheduled Event Card */}
                    {statusDetails.has_conflict && (
                        <>
                            {statusDetails.scheduled_raffle_at ? (
                                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                                    <div className="p-4 sm:p-5 md:p-6">
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
                                                <Dices className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h4 className="text-sm sm:text-base md:text-lg font-bold text-slate-900">
                                                        Raffle Scheduled
                                                    </h4>
                                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-emerald-700 border border-emerald-100">
                                                        Scheduled
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                                    Stall #{statusDetails.stall_number}
                                                    {statusDetails.establishment_name && (
                                                        <>
                                                            <span className="mx-1.5 text-slate-300">•</span>
                                                            {statusDetails.establishment_name}
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 sm:mt-6">
                                            <h5 className="text-sm sm:text-base font-semibold text-slate-900">
                                                Your application is waiting for the raffle.
                                            </h5>
                                            <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-600">
                                                Several vendors applied for this stall. The Market Supervisor will conduct the raffle to determine the winner.
                                            </p>
                                        </div>

                                        {/* Countdown */}
                                        <div className="mt-4">
                                            <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-100 px-3.5 py-3 sm:px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                                                    <div>
                                                        <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-amber-700">
                                                            Raffle starts in
                                                        </p>
                                                        <p className="mt-0.5 text-sm sm:text-base font-bold text-amber-900">
                                                            {getRaffleCountdown(statusDetails.scheduled_raffle_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Date & Time */}
                                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200">
                                                    <Calendar className="h-4 w-4 text-emerald-600" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                        Raffle date & time
                                                    </p>
                                                    <p className="mt-1 text-sm sm:text-base font-bold text-slate-900">
                                                        {new Date(statusDetails.scheduled_raffle_at).toLocaleString('en-US', {
                                                            weekday: 'long',
                                                            month: 'long',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                    </p>
                                                    <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-600">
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
                                                    className="h-11 w-full rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] flex items-center justify-center gap-2"
                                                >
                                                    <Calendar className="h-4 w-4" /> Add to Google Calendar
                                                </Button>
                                            </a>
                                        </div>

                                        {/* Helpful Information */}
                                        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3">
                                            <div className="mt-0.5 shrink-0">
                                                <Info className="h-4 w-4 text-slate-400" />
                                            </div>
                                            <p className="text-xs leading-5 text-slate-500">
                                                The Market Supervisor will conduct the raffle at the scheduled time. You will be notified once the result is available.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
                                    <div className="p-4 sm:p-5 md:p-6">
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-100">
                                                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h4 className="text-sm sm:text-base md:text-lg font-bold text-slate-900">
                                                        Raffle Required
                                                    </h4>
                                                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-amber-700 border border-amber-100">
                                                        Waiting
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                                    Stall #{statusDetails.stall_number}
                                                    {statusDetails.establishment_name && (
                                                        <>
                                                            <span className="mx-1.5 text-slate-300">•</span>
                                                            {statusDetails.establishment_name}
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 sm:mt-6">
                                            <h5 className="text-sm sm:text-base font-semibold text-slate-900">
                                                Several vendors applied for this stall.
                                            </h5>
                                            <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-600">
                                                A raffle is required to determine who will receive the stall. Your application is still active while waiting for the raffle.
                                            </p>
                                        </div>

                                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                What happens next?
                                            </p>
                                            <div className="mt-3 space-y-3">
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                        1
                                                    </div>
                                                    <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600">
                                                        The Market Supervisor schedules the raffle.
                                                    </p>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                        2
                                                    </div>
                                                    <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600">
                                                        The raffle is conducted to select the winner.
                                                    </p>
                                                </div>
                                                <div className="flex items-start gap-3">
                                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                        3
                                                    </div>
                                                    <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600">
                                                        You will be notified once the raffle result is available.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 border border-amber-100">
                                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                            <p className="text-xs leading-5 text-amber-800">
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
