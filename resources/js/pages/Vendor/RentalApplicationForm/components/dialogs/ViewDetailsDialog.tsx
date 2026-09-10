import {
    AlertCircle,
    Briefcase,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Heart,
    Home,
    MapPin,
    Phone,
    ShieldCheck,
    Store,
    User,
    UserCheck,
    XCircle,
} from 'lucide-react';
import React from 'react';
import { PesoSign } from '@/components/CurrencyIcon';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { RentalApplication } from '../../types';

interface ViewDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
}

// Standard Field Component matching Market-Supervisor modal design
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
            className={`flex flex-col gap-1 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 px-3.5 py-2.5 ${colSpan ?? ''}`}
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

// Section Label Divider
function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="col-span-2 sm:col-span-3 flex items-center gap-2 pt-2 pb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-blue-100 dark:bg-blue-900/40" />
        </div>
    );
}

// Status Pill Component
function StatusPill({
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
        label: 'Pending',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-2xs ${cfg.bg} ${cfg.text}`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${cfg.dot} ${s === 'approved' ? 'animate-pulse' : ''}`}
            />
            {cfg.label}
        </span>
    );
}

export default function ViewDetailsDialog({
    open,
    onOpenChange,
    application,
}: ViewDetailsDialogProps) {
    if (!application) return null;

    let parsedNotes: Record<string, any> = {};
    let isJsonNotes = false;
    if (application.notes) {
        try {
            parsedNotes =
                typeof application.notes === 'string'
                    ? JSON.parse(application.notes)
                    : application.notes;
            isJsonNotes = typeof parsedNotes === 'object' && parsedNotes !== null && !Array.isArray(parsedNotes);
        } catch {
            // Raw text note
            isJsonNotes = false;
        }
    }

    const applicant = application.applicant;

    // Resolve applicant details prioritizing structured applicant object or parsed snapshot notes
    const applicantName =
        applicant?.name ||
        parsedNotes.name ||
        application.submittedBy ||
        '—';
    const contactNumber = applicant?.contact_number || parsedNotes.contact_number || '—';
    const residence = applicant?.residence || parsedNotes.residence || '—';
    const birthdate = applicant?.birthdate || parsedNotes.birthdate || '—';
    const rawSex = applicant?.sex || parsedNotes.sex;
    const sex = rawSex ? String(rawSex).toUpperCase() : '—';
    const rawCivilStatus = applicant?.civilStatus || parsedNotes.civilStatus;
    const civilStatus = rawCivilStatus ? String(rawCivilStatus).toUpperCase() : '—';
    const occupation = applicant?.occupation || parsedNotes.occupation || '—';
    const incomeValue = applicant?.annualGrossIncome ?? parsedNotes.annualGrossIncome;
    const address = applicant?.address || parsedNotes.address || '—';

    // Supervisor remarks if notes column contains approval/rejection remarks instead of JSON snapshot
    const supervisorRemarks = !isJsonNotes && typeof application.notes === 'string' && application.notes.trim()
        ? application.notes.trim()
        : null;

    const formatIncome = (income: any) => {
        if (!income) return '—';
        const str = String(income).trim();
        if (str === 'below_200k') return 'Below ₱200,000';
        if (str === '200k_400k') return '₱200,000 - ₱400,000';
        if (str === 'above_400k') return '₱400,000 and Above';
        const numeric = Number(str.replace(/[^0-9.]/g, ''));
        if (!isNaN(numeric) && numeric > 0) {
            return `₱${numeric.toLocaleString('en-US')}`;
        }
        return str;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[640px] max-h-[90vh] overflow-hidden p-0 rounded-2xl border-none shadow-2xl bg-slate-50 dark:bg-slate-950 flex flex-col">
                {/* Standard Dialog Header */}
                <DialogHeader className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex-shrink-0">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                                    Rental Application #{application.applicationNumber}
                                </DialogTitle>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Submitted on {application.applicationDate}
                                </p>
                            </div>
                        </div>

                        <StatusPill
                            status={application.status}
                            reason={application.rejection_reason}
                        />
                    </div>
                </DialogHeader>

                {/* Scrollable Form Body using Field grid layout */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                    {/* REJECTION / CANCELLATION NOTICE BANNER */}
                    {application.rejection_reason &&
                        (application.status === 'rejected' ||
                            application.status === 'cancelled') && (
                            <div className="p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 shadow-2xs">
                                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                                        {application.rejection_reason
                                            .toLowerCase()
                                            .includes('raffle')
                                            ? 'Raffle Selection Outcome'
                                            : 'Rejection / Cancellation Reason'}
                                    </h4>
                                    <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300 leading-relaxed font-medium">
                                        {application.rejection_reason}
                                    </p>
                                </div>
                            </div>
                        )}

                    {/* STALL DETAILS SECTION */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <SectionLabel>Stall & Lease Details</SectionLabel>

                        <Field
                            icon={<Store className="w-3.5 h-3.5" />}
                            label="Stall Number"
                            value={application.stallNumber}
                        />

                        <Field
                            icon={<PesoSign className="w-3.5 h-3.5" />}
                            label="Monthly Rent"
                            value={`₱${application.monthlyRent.toLocaleString('en-US')}`}
                        />

                        <Field
                            icon={<MapPin className="w-3.5 h-3.5" />}
                            label="Establishment Location"
                            value={application.stallLocation}
                            colSpan="col-span-2 sm:col-span-1"
                        />
                    </div>

                    {/* APPLICANT DETAILS SECTION */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <SectionLabel>Applicant Personal Details</SectionLabel>

                        <Field
                            icon={<User className="w-3.5 h-3.5" />}
                            label="Full Name"
                            value={applicantName}
                        />

                        <Field
                            icon={<Phone className="w-3.5 h-3.5" />}
                            label="Contact Number"
                            value={contactNumber}
                        />

                        <Field
                            icon={<Home className="w-3.5 h-3.5" />}
                            label="Residence"
                            value={residence}
                        />

                        <Field
                            icon={<Calendar className="w-3.5 h-3.5" />}
                            label="Birthdate"
                            value={birthdate}
                        />

                        <Field
                            icon={<UserCheck className="w-3.5 h-3.5" />}
                            label="Sex"
                            value={sex}
                        />

                        <Field
                            icon={<Heart className="w-3.5 h-3.5" />}
                            label="Civil Status"
                            value={civilStatus}
                        />

                        <Field
                            icon={<Briefcase className="w-3.5 h-3.5" />}
                            label="Occupation"
                            value={occupation}
                        />

                        <Field
                            icon={<PesoSign className="w-3.5 h-3.5" />}
                            label="Annual Gross Income"
                            value={formatIncome(incomeValue)}
                            colSpan="col-span-2 sm:col-span-2"
                        />

                        <Field
                            icon={<MapPin className="w-3.5 h-3.5" />}
                            label="Complete Address"
                            value={address}
                            colSpan="col-span-2 sm:col-span-3"
                        />
                    </div>

                    {/* AUDIT & REVIEW SECTION */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <SectionLabel>Review & Audit Information</SectionLabel>

                        <Field
                            icon={<ShieldCheck className="w-3.5 h-3.5" />}
                            label="Reviewed By"
                            value={application.reviewedBy || 'Pending Admin Review'}
                        />

                        <Field
                            icon={<Calendar className="w-3.5 h-3.5" />}
                            label="Review Date"
                            value={application.reviewDate}
                        />

                        <Field
                            icon={<FileText className="w-3.5 h-3.5" />}
                            label="Application ID"
                            value={`#${application.id}`}
                        />

                        {supervisorRemarks && (
                            <Field
                                icon={<FileText className="w-3.5 h-3.5 text-blue-500" />}
                                label="Supervisor Remarks / Notes"
                                value={supervisorRemarks}
                                colSpan="col-span-2 sm:col-span-3"
                            />
                        )}

                        {application.rejection_reason && (
                            <Field
                                icon={<AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
                                label="Outcome / Reason"
                                value={application.rejection_reason}
                                colSpan="col-span-2 sm:col-span-3"
                            />
                        )}
                    </div>
                </div>

                {/* Dialog Footer */}
                <DialogFooter className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end flex-shrink-0">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="text-xs px-5 h-9 font-medium cursor-pointer"
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
