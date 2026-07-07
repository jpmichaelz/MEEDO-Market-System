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
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { getPaymentStatusColor, normalizePaymentStatus } from '@/consts/color';
import type { Payment } from './payment_types';
import {
    formatCurrency,
    formatFilipinoDate,
    getPaymentStatusDisplay,
} from './utils';

interface ViewModalProps {
    selectedPayment: Payment | null;
    setSelectedPayment: (payment: Payment | null) => void;
    allPayments?: Payment[];
}

function StatusPill({ status }: { status?: string }) {
    const normalized = normalizePaymentStatus(status);
    const configs = {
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
            label: 'Partial Pay',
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
    } as const;
    const cfg = configs[normalized as keyof typeof configs] ?? configs.pending;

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
    selectedPayment,
    setSelectedPayment,
    allPayments = [],
}: ViewModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'history'>(
        'overview',
    );

    const rentalPayments = useMemo(() => {
        if (!selectedPayment) {
            return [];
        }

        return allPayments
            .filter(
                (payment) => payment.rental.id === selectedPayment.rental.id,
            )
            .sort(
                (a, b) =>
                    new Date(b.created_at).getTime() -
                    new Date(a.created_at).getTime(),
            );
    }, [allPayments, selectedPayment]);

    const fullName = selectedPayment
        ? `${selectedPayment.rental.vendor.first_name} ${selectedPayment.rental.vendor.last_name}`
        : '';
    const initials = fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

    const status = selectedPayment?.rental.payment_status ?? 'pending';
    const normalizedStatus = normalizePaymentStatus(status);

    const statusCardClass =
        normalizedStatus === 'completed'
            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800'
            : normalizedStatus === 'overdue'
                ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                : normalizedStatus === 'partial'
                    ? 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                    : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800';

    const statusIconClass =
        normalizedStatus === 'completed'
            ? 'text-emerald-600'
            : normalizedStatus === 'overdue'
                ? 'text-red-600'
                : 'text-amber-600';

    const paymentDate =
        selectedPayment?.payment_date ??
        selectedPayment?.created_at ??
        selectedPayment?.rental.start_date;

    const resetOnClose = (open: boolean) => {
        if (!open) {
            setActiveTab('overview');
            setSelectedPayment(null);
        }
    };

    return (
        <Dialog open={!!selectedPayment} onOpenChange={resetOnClose}>
            <DialogContent
                className="
                    p-0 overflow-hidden border-none shadow-2xl flex flex-col
                    bg-slate-100 dark:bg-slate-950

                    /* Mobile — full screen */
                    w-screen! max-w-none !h-[100dvh] !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0

                    /* sm+ — slide up from bottom as sheet */
                    sm:!w-[95vw] sm:!max-w-none sm:!h-[95vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2

                    /* md+ — regular centered dialog */
                    md:!w-[80vw] md:!max-w-[1240px] md:!h-[90vh]
                "
            >
                {/* ── Header ── */}
                <DialogHeader className="relative overflow-hidden shrink-0 px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-b border-blue-100 dark:border-slate-800 bg-linear-to-r from-blue-500 via-blue-600 to-indigo-600">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%)]" />
                    <div className="absolute -top-10 right-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute bottom-0 left-10 h-20 w-20 rounded-full bg-cyan-300/10 blur-2xl" />

                    <div className="relative flex items-center justify-between gap-3">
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

                        <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                            {[
                                {
                                    key: 'overview' as const,
                                    label: 'Overview',
                                    icon: <CreditCard size={11} />,
                                },
                                {
                                    key: 'history' as const,
                                    label: 'History',
                                    icon: <Calendar size={11} />,
                                },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 ${activeTab === tab.key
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
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                            <SectionLabel>Vendor Information</SectionLabel>

                            <Field
                                icon={<User size={11} />}
                                label="Vendor Name"
                                value={fullName}
                                colSpan="col-span-2 sm:col-span-1"
                            />
                            <Field
                                icon={<Mail size={11} />}
                                label="Email Address"
                                value={selectedPayment?.rental.vendor.email}
                            />
                            <Field
                                icon={<Phone size={11} />}
                                label="Contact Number"
                                value={
                                    selectedPayment?.rental.vendor
                                        .contact_number
                                }
                            />

                            <SectionLabel>Payment Details</SectionLabel>

                            <Field
                                icon={<FileText size={11} />}
                                label="Reference Number"
                                value={
                                    selectedPayment
                                        ? `#${selectedPayment.id}`
                                        : undefined
                                }
                                colSpan="col-span-2 sm:col-span-1"
                            />
                            <Field
                                icon={<CreditCard size={11} />}
                                label="Payment Type"
                                value="Rental Payment"
                            />
                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Amount"
                                value={
                                    selectedPayment?.amount
                                        ? formatCurrency(
                                            selectedPayment.amount,
                                            'PHP',
                                        )
                                        : undefined
                                }
                            />

                            <Field
                                icon={<CreditCard size={11} />}
                                label="Payment Method"
                                value={
                                    selectedPayment?.payment_method
                                        ? selectedPayment.payment_method
                                            .charAt(0)
                                            .toUpperCase() +
                                        selectedPayment.payment_method.slice(
                                            1,
                                        )
                                        : undefined
                                }
                            />
                            <Field
                                icon={<Calendar size={11} />}
                                label="Payment Date"
                                value={
                                    paymentDate
                                        ? formatFilipinoDate(paymentDate)
                                        : undefined
                                }
                            />
                            <Field
                                icon={<User size={11} />}
                                label="Recorded By"
                                value={selectedPayment?.recorded_by?.username}
                            />

                            <SectionLabel>Payment Status</SectionLabel>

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

                                {normalizedStatus === 'completed' &&
                                    paymentDate && (
                                        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
                                            <div>
                                                Recorded by:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {selectedPayment
                                                        ?.recorded_by
                                                        ?.username ?? '—'}
                                                </span>
                                            </div>
                                            <div>
                                                Date:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {formatFilipinoDate(
                                                        paymentDate,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                {normalizedStatus === 'partial' && (
                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                        Partial payment received for this rental
                                        period.
                                    </p>
                                )}

                                {normalizedStatus === 'overdue' && (
                                    <p className="text-xs text-red-700 dark:text-red-400">
                                        This rental has overdue bills. Please
                                        follow up with the vendor for payment.
                                    </p>
                                )}

                                {normalizedStatus === 'pending' && (
                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                        No payment has been recorded yet for
                                        this rental period.
                                    </p>
                                )}
                            </div>

                            {selectedPayment?.rental.notes && (
                                <>
                                    <SectionLabel>Notes</SectionLabel>
                                    <div className="col-span-2 sm:col-span-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-3 py-2.5">
                                        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                                            <FileText size={11} />
                                            Description
                                        </span>
                                        <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug">
                                            {selectedPayment.rental.notes}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div className="flex flex-col gap-3">
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                    <Calendar
                                        size={13}
                                        className="text-blue-500"
                                    />
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                        Payment History
                                    </span>
                                    <span className="text-[11px] text-blue-500 dark:text-blue-400 ml-auto">
                                        {rentalPayments.length} record
                                        {rentalPayments.length === 1 ? '' : 's'}
                                    </span>
                                </div>

                                <div className="p-3 sm:p-4">
                                    <div className="space-y-2">
                                        {rentalPayments.length === 0 ? (
                                            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-8 text-center">
                                                <Calendar className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                <p className="text-sm text-gray-500 dark:text-slate-400">
                                                    No payment records for this
                                                    rental
                                                </p>
                                            </div>
                                        ) : (
                                            rentalPayments.map((payment) => {
                                                const colors =
                                                    getPaymentStatusColor(
                                                        payment.rental
                                                            .payment_status,
                                                    );

                                                return (
                                                    <div
                                                        key={payment.id}
                                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-medium text-gray-800 dark:text-slate-100 truncate">
                                                                    {formatFilipinoDate(
                                                                        payment.payment_date ??
                                                                        payment.created_at,
                                                                    )}
                                                                </p>
                                                                <p className="text-[10px] text-gray-500 dark:text-slate-400 truncate">
                                                                    #
                                                                    {payment.id}
                                                                    {payment
                                                                        .rental
                                                                        .stall
                                                                        .stall_number
                                                                        ? ` · Stall ${payment.rental.stall.stall_number}`
                                                                        : ''}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-5 sm:pl-0">
                                                            <p className="text-xs font-semibold text-gray-800 dark:text-slate-100">
                                                                {formatCurrency(
                                                                    payment.amount,
                                                                    'PHP',
                                                                )}
                                                            </p>
                                                            <Badge
                                                                variant="outline"
                                                                className={`text-[10px] font-medium ${colors.bg} ${colors.text} ${colors.border}`}
                                                            >
                                                                {getPaymentStatusDisplay(
                                                                    payment
                                                                        .rental
                                                                        .payment_status,
                                                                )}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                    <Store
                                        size={13}
                                        className="text-blue-500"
                                    />
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                        Stall Information
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4">
                                    <Field
                                        icon={<Store size={11} />}
                                        label="Stall Number"
                                        value={
                                            selectedPayment?.rental.stall
                                                .stall_number
                                        }
                                    />
                                    <Field
                                        icon={<Building2 size={11} />}
                                        label="Establishment"
                                        value={
                                            selectedPayment?.rental.stall
                                                .establishment?.name
                                        }
                                    />
                                    <Field
                                        icon={<MapPin size={11} />}
                                        label="Section"
                                        value={
                                            selectedPayment?.rental.stall
                                                .section?.section_name
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-shrink-0 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedPayment(null)}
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
