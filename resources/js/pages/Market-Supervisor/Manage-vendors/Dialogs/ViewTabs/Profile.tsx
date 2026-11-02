import {
    ArrowRight,
    Calendar,
    Eye,
    FileText,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    Store,
    Trash2,
    User,
} from 'lucide-react';
import React, { useCallback } from 'react';

import { Button } from '@/components/ui/button';
import type { vendor } from '../../type';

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

const ROLE_LABELS: Record<string, string> = {
    vendor: 'Vendor',
    market_supervisor: 'Market Supervisor',
    account_officer: 'Revenue Collector',
};

interface ProfileTabProps {
    vendor: vendor | null;
    approvalStatus: string | undefined;
    setActiveTab: (tab: 'profile' | 'documents' | 'stalls') => void;
    setImageZoomOpen?: (val: boolean) => void;
    fullName: string;
    onArchiveVendor?: (vendor: vendor) => void;
}

export const ProfileTab = React.memo(function ProfileTab({
    vendor,
    approvalStatus,
    setActiveTab,
    setImageZoomOpen,
    fullName,
    onArchiveVendor,
}: ProfileTabProps) {
    const loi =
        vendor?.letter_of_intent ??
        vendor?.vendor?.letter_of_intent ??
        (vendor as any)?.letterOfIntent;

    const isPending = !approvalStatus || approvalStatus === 'pending';

    const goToDocumentsTab = useCallback(() => {
        setActiveTab('documents');
    }, [setActiveTab]);

    const openSubmittedLoiModal = useCallback(() => {
        if (setImageZoomOpen) {
            setImageZoomOpen(true);
        } else {
            setActiveTab('documents');
        }
    }, [setImageZoomOpen, setActiveTab]);

    const approvalSection = (
        <>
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
                                approvalStatus === 'approved'
                                    ? 'text-emerald-600'
                                    : approvalStatus === 'rejected'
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

                {approvalStatus === 'approved' && loi?.review_date && (
                    <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
                        <div>
                            Reviewed by:{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {loi.reviewer?.first_name}{' '}
                                {loi.reviewer?.last_name}
                            </span>
                        </div>
                        <div>
                            Date:{' '}
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {new Date(loi.review_date).toLocaleDateString(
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

                {(approvalStatus === 'rejected' ||
                    approvalStatus === 'profile_changes_required') &&
                    (vendor?.vendor?.rejection_reason ||
                        vendor?.rejection_reason) && (
                        <div>
                            <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mb-1">
                                {approvalStatus === 'profile_changes_required'
                                    ? 'Profile Changes Requested'
                                    : 'Reason for Rejection'}
                            </p>
                            <p className="text-xs text-amber-700 dark:text-amber-300 bg-white/70 dark:bg-amber-950/30 rounded-lg p-2.5 border border-amber-200/70">
                                {vendor?.vendor?.rejection_reason ??
                                    vendor?.rejection_reason}
                            </p>
                        </div>
                    )}

                {isPending && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <p className="text-xs text-amber-700 dark:text-amber-400">
                            Awaiting review. Go to{' '}
                            <button
                                type="button"
                                onClick={goToDocumentsTab}
                                className="font-semibold underline underline-offset-2 cursor-pointer"
                            >
                                Documents
                            </button>{' '}
                            to approve or reject.
                        </p>

                        <button
                            type="button"
                            onClick={openSubmittedLoiModal}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-1.5 text-xs font-semibold transition-colors shadow-xs shrink-0 cursor-pointer"
                        >
                            <Eye size={13} />
                            <span>View Submitted LOI</span>
                        </button>
                    </div>
                )}
            </div>
        </>
    );

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            {isPending && approvalSection}

            <SectionLabel>Personal Information</SectionLabel>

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
                value={vendor?.civil_status ?? vendor?.vendor?.civil_status}
            />
            <Field
                icon={<User size={11} />}
                label="Occupation"
                value={vendor?.occupation ?? vendor?.vendor?.occupation}
            />
            <Field
                icon={<Store size={11} />}
                label="Role"
                value={ROLE_LABELS[vendor?.role ?? 'vendor']}
            />

            <SectionLabel>Contact & Location</SectionLabel>

            {/* Email spans full row on mobile */}
            <Field
                icon={<Mail size={11} />}
                label="Email Address"
                value={vendor?.email ?? vendor?.vendor?.email}
                colSpan="col-span-2 sm:col-span-1"
            />
            <Field
                icon={<User size={11} />}
                label="Login Username"
                value={
                    (vendor as any)?.username ??
                    (vendor as any)?.user?.username ??
                    '—'
                }
            />
            <Field
                icon={<Phone size={11} />}
                label="Phone Number"
                value={vendor?.contact_number ?? vendor?.vendor?.contact_number}
            />
            <Field
                icon={<MapPin size={11} />}
                label="Residence"
                value={vendor?.residence ?? vendor?.vendor?.residence}
            />

            {/* Home address */}
            <Field
                icon={<MapPin size={11} />}
                label="Home Address"
                value={vendor?.address ?? vendor?.vendor?.address}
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

            {!isPending && approvalSection}

            {/* Quick Access Card: Documents & QR Pass */}
            <div className="col-span-2 sm:col-span-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                        <FileText size={18} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Letter of Intent & Inspection QR Pass
                            </h4>
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-white dark:bg-slate-800 border text-slate-600 dark:text-slate-300">
                                {loi ? 'Uploaded' : 'No Document'}
                            </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Review application documents, verify applicant
                            details, and generate vendor QR pass cards.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={goToDocumentsTab}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-1.5 text-xs font-medium transition-colors shadow-sm shrink-0 cursor-pointer"
                >
                    <span>View Docs & QR</span>
                    <ArrowRight size={13} />
                </button>
            </div>

            {/* Danger Zone: Vendor Archival */}
            {onArchiveVendor && vendor && (
                <div className="col-span-2 sm:col-span-3 rounded-xl border border-rose-200/90 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                            <Trash2 size={16} />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Archive Vendor Account
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Safely archive this vendor record. Active stall rentals and financial ledgers remain strictly guarded.
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onArchiveVendor(vendor)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/50 px-3.5 py-1.5 text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                        <Trash2 size={13} />
                        <span>Archive Vendor</span>
                    </Button>
                </div>
            )}
        </div>
    );
});
ProfileTab.displayName = 'ProfileTab';
