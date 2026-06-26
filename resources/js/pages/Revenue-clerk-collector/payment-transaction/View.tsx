import {
    Building2,
    Calendar,
    CreditCard,
    FileText,
    Mail,
    MapPin,
    PhilippinePeso,
    Phone,
    ShieldCheck,
    Store,
    User,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Payment } from './payment_types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface ViewModalProps {
    payment: Payment | null;
    isOpen: boolean;
    onClose: () => void;
}

function StatusPill({ status }: { status?: string }) {
    const s = (status ?? 'pending').toLowerCase();
    const cfg = {
        completed: {
            dot: 'bg-emerald-400',
            text: 'text-emerald-800',
            bg: 'bg-emerald-100 border-emerald-300',
            label: 'Full Paid',
        },
        partial: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Partial',
        },
        overdue: {
            dot: 'bg-red-400',
            text: 'text-red-800',
            bg: 'bg-red-100 border-red-300',
            label: 'Overdue',
        },
        pending: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Pending',
        },
    }[s] ?? {
        dot: 'bg-amber-400',
        text: 'text-amber-800',
        bg: 'bg-amber-100 border-amber-300',
        label: 'Pending',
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

export default function ViewModal({
    payment,
    isOpen,
    onClose,
}: ViewModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'rental'>(
        'overview',
    );

    const fullName = payment?.vendorName ?? '';
    const initials = fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

    const status = payment?.status ?? 'pending';
    const amountPaid =
        payment?.amount != null && payment?.balance != null
            ? payment.amount - payment.balance
            : null;

    const resetOnClose = (open: boolean) => {
        if (!open) {
            setActiveTab('overview');
            onClose();
        }
    };

    const statusCardClass =
        status === 'completed'
            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
            : status === 'overdue'
              ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
              : status === 'partial'
                ? 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800';

    const statusIconClass =
        status === 'completed'
            ? 'text-emerald-600'
            : status === 'overdue'
              ? 'text-red-600'
              : 'text-amber-600';

    return (
        <Dialog open={isOpen} onOpenChange={resetOnClose}>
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
                                    {fullName || 'Payment Details'}
                                </DialogTitle>
                                <div className="scale-90 origin-left">
                                    <StatusPill status={status} />
                                </div>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                            {[
                                {
                                    key: 'overview' as const,
                                    label: 'Overview',
                                    icon: <CreditCard size={11} />,
                                },
                                {
                                    key: 'rental' as const,
                                    label: 'Rental',
                                    icon: <Store size={11} />,
                                },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 ${
                                        activeTab === tab.key
                                            ? 'bg-white text-blue-700 shadow-sm'
                                            : 'text-blue-100 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    {tab.icon}
                                    <span className="hidden xs:inline sm:inline">
                                        {tab.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </DialogHeader>

                {/* ── Scrollable Body ── */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                    {/* ═══ TAB 1: Overview ═══ */}
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                            <SectionLabel>Vendor Information</SectionLabel>

                            <Field
                                icon={<User size={11} />}
                                label="Vendor Name"
                                value={payment?.vendorName}
                                colSpan="col-span-2 sm:col-span-1"
                            />
                            <Field
                                icon={<Mail size={11} />}
                                label="Email Address"
                                value={payment?.vendorEmail}
                            />
                            <Field
                                icon={<Phone size={11} />}
                                label="Contact Number"
                                value={payment?.vendorContact}
                            />

                            <Field
                                icon={<FileText size={11} />}
                                label="Reference Number"
                                value={payment?.referenceNumber}
                                colSpan="col-span-2 sm:col-span-1"
                            />
                            <Field
                                icon={<CreditCard size={11} />}
                                label="Payment Type"
                                value="Rental Payment"
                            />
                            <Field
                                icon={<User size={11} />}
                                label="Vendor ID"
                                value={payment?.vendorId}
                            />

                            <SectionLabel>Payment Details</SectionLabel>

                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Total Amount"
                                value={formatCurrency(payment?.amount, 'PHP')}
                            />
                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Amount Paid"
                                value={
                                    amountPaid != null
                                        ? formatCurrency(amountPaid, 'PHP')
                                        : undefined
                                }
                            />
                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Balance"
                                value={formatCurrency(payment?.balance, 'PHP')}
                            />

                            <Field
                                icon={<CreditCard size={11} />}
                                label="Payment Method"
                                value={
                                    payment?.paymentMethod
                                        ? payment.paymentMethod
                                              .charAt(0)
                                              .toUpperCase() +
                                          payment.paymentMethod.slice(1)
                                        : undefined
                                }
                            />
                            <Field
                                icon={<Calendar size={11} />}
                                label="Payment Date"
                                value={formatFilipinoDate(payment?.paymentDate)}
                            />
                            <Field
                                icon={<User size={11} />}
                                label="Recorded By"
                                value={payment?.recordedBy?.username}
                            />

                            <SectionLabel>Payment Status</SectionLabel>

                            {/* Status card — full width */}
                            <div
                                className={`col-span-2 sm:col-span-3 rounded-xl border p-3.5 ${statusCardClass}`}
                            >
                                <div className="flex items-center justify-between mb-2.5">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck
                                            size={14}
                                            className={statusIconClass}
                                        />
                                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                            Payment Status
                                        </span>
                                    </div>
                                    <StatusPill status={status} />
                                </div>

                                {status === 'completed' &&
                                    payment?.paymentDate && (
                                        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
                                            <div>
                                                Recorded by:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {payment.recordedBy
                                                        ?.username ?? '—'}
                                                </span>
                                            </div>
                                            <div>
                                                Date:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {formatFilipinoDate(
                                                        payment.paymentDate,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                {status === 'partial' && (
                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                        Partial payment received. Remaining
                                        balance:{' '}
                                        <span className="font-semibold">
                                            {formatCurrency(
                                                payment?.balance,
                                                'PHP',
                                            )}
                                        </span>
                                    </p>
                                )}

                                {status === 'overdue' && (
                                    <p className="text-xs text-red-700 dark:text-red-400">
                                        This rental has overdue bills. Please
                                        follow up with the vendor for payment.
                                    </p>
                                )}

                                {status === 'pending' && (
                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                        No payment has been recorded yet for
                                        this rental period.
                                    </p>
                                )}
                            </div>

                            {payment?.description && (
                                <>
                                    <SectionLabel>Notes</SectionLabel>
                                    <div className="col-span-2 sm:col-span-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-3 py-2.5">
                                        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                                            <FileText size={11} />
                                            Description
                                        </span>
                                        <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug">
                                            {payment.description}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* ═══ TAB 2: Rental ═══ */}
                    {activeTab === 'rental' && (
                        <div className="flex flex-col gap-3">
                            {/* Stall details card */}
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                    <Store
                                        size={13}
                                        className="text-blue-500"
                                    />
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                        Stall & Location
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4">
                                    <Field
                                        icon={<Store size={11} />}
                                        label="Stall Number"
                                        value={payment?.stallNumber}
                                    />
                                    <Field
                                        icon={<Building2 size={11} />}
                                        label="Establishment"
                                        value={payment?.establishment}
                                    />
                                    <Field
                                        icon={<MapPin size={11} />}
                                        label="Section"
                                        value={payment?.sectionName}
                                    />
                                    <Field
                                        icon={<PhilippinePeso size={11} />}
                                        label="Rental Rate"
                                        value={
                                            payment?.stallRentalRate
                                                ? formatCurrency(
                                                      payment.stallRentalRate,
                                                      'PHP',
                                                  )
                                                : undefined
                                        }
                                    />
                                    <Field
                                        icon={<Store size={11} />}
                                        label="Stall Status"
                                        value={
                                            payment?.stallStatus
                                                ? payment.stallStatus
                                                      .charAt(0)
                                                      .toUpperCase() +
                                                  payment.stallStatus.slice(1)
                                                : undefined
                                        }
                                    />
                                    <Field
                                        icon={<FileText size={11} />}
                                        label="Rental Status"
                                        value={
                                            payment?.rentalStatus
                                                ? payment.rentalStatus
                                                      .charAt(0)
                                                      .toUpperCase() +
                                                  payment.rentalStatus.slice(1)
                                                : undefined
                                        }
                                    />
                                </div>
                            </div>

                            {/* Rental period card */}
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                <div className="px-4 py-2.5 bg-blue-600 dark:bg-blue-800">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-white">
                                        Rental Period
                                    </p>
                                    <p className="text-[10px] text-blue-200 mt-0.5">
                                        Active rental contract details
                                    </p>
                                </div>

                                <div className="p-3 sm:p-4">
                                    <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden mb-3">
                                        <div className="px-3 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                                                Start Date
                                            </p>
                                            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                {formatFilipinoDate(
                                                    payment?.startDate,
                                                )}
                                            </p>
                                        </div>
                                        <div className="px-3 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                                                End Date
                                            </p>
                                            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                {formatFilipinoDate(
                                                    payment?.endDate,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {payment?.sectionDescription && (
                                        <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 px-3 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                                                Section Description
                                            </p>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                                {payment.sectionDescription}
                                            </p>
                                        </div>
                                    )}

                                    {payment?.rentalNotes && (
                                        <div className="mt-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 px-3 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                                                Rental Notes
                                            </p>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                                {payment.rentalNotes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Summary card */}
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                <div className="flex items-center gap-4 p-4">
                                    <div className="flex-shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 p-3 bg-blue-50 dark:bg-blue-950/30">
                                        <PhilippinePeso
                                            size={24}
                                            className="text-blue-600 dark:text-blue-400"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                                            {formatCurrency(
                                                payment?.amount,
                                                'PHP',
                                            )}{' '}
                                            total rental
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                            {payment?.balance != null &&
                                            payment.balance > 0
                                                ? `${formatCurrency(payment.balance, 'PHP')} remaining balance on stall ${payment?.stallNumber ?? '—'}.`
                                                : `Fully paid for stall ${payment?.stallNumber ?? '—'}.`}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                <div className="flex-shrink-0 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onClose}
                            className="rounded-xl h-9 px-4 text-xs font-semibold"
                        >
                            Close
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
