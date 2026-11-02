import { AlertTriangle, ShieldCheck } from 'lucide-react';
import React from 'react';

import { STATUS_LABELS } from '../types';

export function Field({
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

export function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="col-span-2 sm:col-span-3 flex items-center gap-2 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 dark:text-blue-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-blue-100 dark:bg-blue-900/40" />
        </div>
    );
}

export function StatusPill({
    status,
    reason,
}: {
    status?: string;
    reason?: string | null;
}) {
    const s = (status ?? 'pending').toLowerCase();
    const isRaffleLost =
        s === 'cancelled' && reason?.toLowerCase().includes('raffle');
    const cfg = {
        approved: {
            dot: 'bg-emerald-400',
            text: 'text-emerald-800 dark:text-emerald-300',
            bg: 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800',
            label: 'Approved',
        },
        rejected: {
            dot: 'bg-red-400',
            text: 'text-red-800 dark:text-red-300',
            bg: 'bg-red-100 dark:bg-red-950/60 border-red-300 dark:border-red-800',
            label: 'Rejected',
        },
        under_review: {
            dot: 'bg-blue-400',
            text: 'text-blue-800 dark:text-blue-300',
            bg: 'bg-blue-100 dark:bg-blue-950/60 border-blue-300 dark:border-blue-800',
            label: 'Under Review',
        },
        cancelled: {
            dot: 'bg-slate-400',
            text: 'text-slate-700 dark:text-slate-300',
            bg: 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700',
            label: isRaffleLost ? 'Lost Raffle' : 'Cancelled',
        },
        draft: {
            dot: 'bg-slate-400',
            text: 'text-slate-800 dark:text-slate-300',
            bg: 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700',
            label: 'Draft',
        },
        pending: {
            dot: 'bg-amber-400',
            text: 'text-amber-800 dark:text-amber-300',
            bg: 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800',
            label: 'Pending',
        },
    }[s] ?? {
        dot: 'bg-amber-400',
        text: 'text-amber-800 dark:text-amber-300',
        bg: 'bg-amber-100 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800',
        label: STATUS_LABELS[s] ?? 'Pending',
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

interface ApplicationStatusCardProps {
    status?: string;
    reviewedAt?: string;
    reviewedBy?: number;
    rejectionReason?: string;
    notes?: string;
    stallBlocked?: boolean;
    stallBlockedReason?: string | null;
    stallNumber?: string | null;
    hasConflict?: boolean;
}

function getSupervisorNotes(notes?: string): string | null {
    if (!notes) {
        return null;
    }

    try {
        JSON.parse(notes);
        return null;
    } catch {
        return notes;
    }
}

export function ApplicationStatusCard({
    status,
    reviewedAt,
    reviewedBy,
    rejectionReason,
    notes,
    stallBlocked,
    stallBlockedReason,
    stallNumber,
    hasConflict,
}: ApplicationStatusCardProps) {
    const applicationStatus = status ?? 'pending';
    const supervisorNotes = getSupervisorNotes(notes);

    const statusCardClass =
        stallBlocked
            ? 'bg-amber-50/90 border-amber-300 dark:bg-amber-950/30 dark:border-amber-700/70 shadow-xs'
            : applicationStatus === 'approved'
              ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
              : applicationStatus === 'under_review'
                ? 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800'
                : applicationStatus === 'rejected'
                  ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                  : applicationStatus === 'cancelled'
                    ? 'bg-slate-50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800'
                    : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800';

    const statusIconClass =
        stallBlocked
            ? 'text-amber-600'
            : applicationStatus === 'approved'
              ? 'text-emerald-600'
              : applicationStatus === 'under_review'
                ? 'text-blue-600'
                : applicationStatus === 'rejected'
                  ? 'text-red-600'
                  : applicationStatus === 'cancelled'
                    ? 'text-slate-600'
                    : 'text-amber-600';

    return (
        <div
            className={`col-span-2 sm:col-span-3 rounded-xl border p-3.5 ${statusCardClass}`}
        >
            <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                    <ShieldCheck size={14} className={statusIconClass} />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Application Status
                    </span>
                </div>
                <StatusPill
                    status={applicationStatus}
                    reason={rejectionReason}
                />
            </div>

            {/* Clear Stall Blocked Alert (when occupied by another vendor) */}
            {stallBlocked && (
                <div className="mt-1 mb-2.5 p-3 rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-100/70 dark:bg-amber-900/30 text-amber-950 dark:text-amber-100 shadow-2xs">
                    <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5 text-xs">
                            <p className="font-bold text-amber-950 dark:text-amber-100">
                                Cannot Approve This Application
                            </p>
                            <p className="text-[11px] leading-relaxed text-amber-800 dark:text-amber-200 font-medium">
                                {stallBlockedReason ||
                                    `The stall requested (${stallNumber || 'requested stall'}) is already occupied by another vendor.`}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Conflict Alert (Multiple applicants for same stall) */}
            {hasConflict && !stallBlocked && (
                <div className="mt-1 mb-2.5 p-3 rounded-xl border border-purple-300/80 dark:border-purple-700/60 bg-purple-100/70 dark:bg-purple-900/30 text-purple-950 dark:text-purple-100 shadow-2xs">
                    <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5 text-xs">
                            <p className="font-bold text-purple-950 dark:text-purple-100">
                                Conflicting Applications (Raffle Required)
                            </p>
                            <p className="text-[11px] leading-relaxed text-purple-800 dark:text-purple-200 font-medium">
                                Multiple vendors have applied for this stall. A public raffle draw is required before approval.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {reviewedAt && (
                <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
                    <div>
                        Reviewed by:{' '}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                            ID #{reviewedBy}
                        </span>
                    </div>
                    <div>
                        Date:{' '}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {new Date(reviewedAt).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                            })}
                        </span>
                    </div>
                </div>
            )}

            {(applicationStatus === 'rejected' ||
                applicationStatus === 'cancelled') && (
                <div className="mt-2.5">
                    <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 mb-1">
                        {(() => {
                            const reasonLower = (rejectionReason || '').toLowerCase();
                            if (reasonLower.includes('raffle')) return 'Raffle Selection Outcome';
                            if (reasonLower.includes('another applicant was selected') || reasonLower.includes('not selected')) return 'Stall Selection Outcome';
                            if (applicationStatus === 'cancelled') return 'Reason for Revocation';
                            return 'Reason for Rejection';
                        })()}
                    </p>
                    <p className="text-xs text-rose-700 dark:text-rose-300 bg-white/70 dark:bg-rose-950/30 rounded-lg p-2.5 border border-rose-200/70 dark:border-rose-900/60">
                        {rejectionReason || 'No reason provided'}
                    </p>
                </div>
            )}

            {supervisorNotes && (
                <div className="mt-2.5">
                    <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Notes
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-950/30 rounded-lg p-2.5 border border-slate-200/70 dark:border-slate-700/70">
                        {supervisorNotes}
                    </p>
                </div>
            )}

            {!stallBlocked &&
                !hasConflict &&
                (applicationStatus === 'pending' ||
                    applicationStatus === 'draft') && (
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                        This application is awaiting review.
                    </p>
                )}
        </div>
    );
}
