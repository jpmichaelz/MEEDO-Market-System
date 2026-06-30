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
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import PaymentsHistoryFilters from '../PaymentsHistoryFilters';
import type { Payment, PaymentFilters } from '../types';
import {
    filterAndSortPayments,
    formatCurrency,
    formatDate,
    getPaymentStatusDisplay,
    getStatusBadge,
} from '../utils';

interface ViewModalProps {
    selectedPayment: Payment | null;
    setSelectedPayment: (payment: Payment | null) => void;
    allPayments: Payment[];
}

const defaultModalFilters: PaymentFilters = {
    search: '',
    statusFilter: '',
    typeFilter: '',
    establishment: '',
    dateSort: 'desc',
    alphabeticalSort: '',
};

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

export default function PaymentHistoryModal({
    selectedPayment,
    setSelectedPayment,
    allPayments,
}: ViewModalProps) {
    const [modalFilters, setModalFilters] =
        useState<PaymentFilters>(defaultModalFilters);
    const [activeTab, setActiveTab] = useState<'overview' | 'history'>(
        'overview',
    );

    useEffect(() => {
        if (selectedPayment) {
            setModalFilters(defaultModalFilters);
            setActiveTab('overview');
        }
    }, [selectedPayment?.id]);

    const updateModalFilter = (key: string, value: string) => {
        setModalFilters((prev) => ({ ...prev, [key]: value }));
    };

    const vendorPayments = useMemo(() => {
        if (!selectedPayment) {
            return [];
        }

        return allPayments.filter(
            (payment) => payment.vendorId === selectedPayment.vendorId,
        );
    }, [allPayments, selectedPayment]);

    const filteredVendorPayments = useMemo(
        () => filterAndSortPayments(vendorPayments, modalFilters),
        [vendorPayments, modalFilters],
    );

    const fullName = selectedPayment?.vendorName ?? '';
    const initials = fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

    const status = selectedPayment?.status ?? 'pending';
    const amountPaid =
        selectedPayment?.amount != null && selectedPayment?.balance != null
            ? selectedPayment.amount - selectedPayment.balance
            : null;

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
                                    key: 'history' as const,
                                    label: 'History',
                                    icon: <Calendar size={11} />,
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
                                value={selectedPayment?.vendorName}
                                colSpan="col-span-2 sm:col-span-1"
                            />
                            <Field
                                icon={<Mail size={11} />}
                                label="Email Address"
                                value={selectedPayment?.vendorEmail}
                            />
                            <Field
                                icon={<Phone size={11} />}
                                label="Contact Number"
                                value={selectedPayment?.vendorContact}
                            />

                            <Field
                                icon={<FileText size={11} />}
                                label="Reference Number"
                                value={selectedPayment?.referenceNumber}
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
                                value={selectedPayment?.vendorId}
                            />

                            <SectionLabel>Payment Details</SectionLabel>

                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Total Amount"
                                value={
                                    selectedPayment?.amount
                                        ? formatCurrency(selectedPayment.amount)
                                        : undefined
                                }
                            />
                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Amount Paid"
                                value={
                                    amountPaid != null
                                        ? formatCurrency(amountPaid)
                                        : undefined
                                }
                            />
                            <Field
                                icon={<PhilippinePeso size={11} />}
                                label="Balance"
                                value={
                                    selectedPayment?.balance
                                        ? formatCurrency(
                                              selectedPayment.balance,
                                          )
                                        : undefined
                                }
                            />

                            <Field
                                icon={<CreditCard size={11} />}
                                label="Payment Method"
                                value={
                                    selectedPayment?.paymentMethod
                                        ? selectedPayment.paymentMethod
                                              .charAt(0)
                                              .toUpperCase() +
                                          selectedPayment.paymentMethod.slice(1)
                                        : undefined
                                }
                            />
                            <Field
                                icon={<Calendar size={11} />}
                                label="Payment Date"
                                value={
                                    selectedPayment?.paymentDate
                                        ? formatDate(
                                              selectedPayment.paymentDate,
                                          )
                                        : undefined
                                }
                            />
                            <Field
                                icon={<User size={11} />}
                                label="Recorded By"
                                value={selectedPayment?.recordedBy?.username}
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
                                    selectedPayment?.paymentDate && (
                                        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-8 text-xs text-slate-600 dark:text-slate-400">
                                            <div>
                                                Recorded by:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {selectedPayment.recordedBy
                                                        ?.username ?? '—'}
                                                </span>
                                            </div>
                                            <div>
                                                Date:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {formatDate(
                                                        selectedPayment.paymentDate,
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
                                            {selectedPayment?.balance
                                                ? formatCurrency(
                                                      selectedPayment.balance,
                                                  )
                                                : '—'}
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

                            {selectedPayment?.description && (
                                <>
                                    <SectionLabel>Notes</SectionLabel>
                                    <div className="col-span-2 sm:col-span-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-3 py-2.5">
                                        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                                            <FileText size={11} />
                                            Description
                                        </span>
                                        <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug">
                                            {selectedPayment.description}
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* ═══ TAB 2: History ═══ */}
                    {activeTab === 'history' && (
                        <div className="flex flex-col gap-3">
                            {/* Payment History Card */}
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
                                        {filteredVendorPayments.length} of{' '}
                                        {vendorPayments.length} records
                                    </span>
                                </div>

                                <div className="p-3 sm:p-4">
                                    <PaymentsHistoryFilters
                                        variant="modal"
                                        filters={modalFilters}
                                        onFilterChange={updateModalFilter}
                                    />

                                    <div className="mt-3 space-y-2">
                                        {filteredVendorPayments.length === 0 ? (
                                            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 py-8 text-center">
                                                <Calendar className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                <p className="text-sm text-gray-500">
                                                    {vendorPayments.length === 0
                                                        ? 'No payment yet'
                                                        : 'No records match your filters'}
                                                </p>
                                            </div>
                                        ) : (
                                            filteredVendorPayments.map(
                                                (payment) => (
                                                    <div
                                                        key={`${payment.referenceNumber}-${payment.id}`}
                                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-medium text-gray-800 dark:text-slate-100 truncate">
                                                                    {formatDate(
                                                                        payment.paymentDate,
                                                                    )}
                                                                </p>
                                                                <p className="text-[10px] text-gray-500 dark:text-slate-400 truncate">
                                                                    {
                                                                        payment.referenceNumber
                                                                    }
                                                                    {payment.stallNumber
                                                                        ? ` · Stall ${payment.stallNumber}`
                                                                        : ''}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-5 sm:pl-0">
                                                            <p className="text-xs font-semibold text-gray-800 dark:text-slate-100">
                                                                {formatCurrency(
                                                                    payment.amount,
                                                                )}
                                                            </p>
                                                            <Badge
                                                                variant="outline"
                                                                className={`text-[10px] font-medium ${getStatusBadge(
                                                                    payment.status,
                                                                )}`}
                                                            >
                                                                {getPaymentStatusDisplay(
                                                                    payment.status,
                                                                )}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                ),
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Additional Info */}
                            {selectedPayment?.stallNumber ||
                            selectedPayment?.establishment ||
                            selectedPayment?.sectionName ? (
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
                                        {selectedPayment.stallNumber && (
                                            <Field
                                                icon={<Store size={11} />}
                                                label="Stall Number"
                                                value={
                                                    selectedPayment.stallNumber
                                                }
                                            />
                                        )}
                                        {selectedPayment.establishment && (
                                            <Field
                                                icon={<Building2 size={11} />}
                                                label="Establishment"
                                                value={
                                                    selectedPayment.establishment
                                                }
                                            />
                                        )}
                                        {selectedPayment.sectionName && (
                                            <Field
                                                icon={<MapPin size={11} />}
                                                label="Section"
                                                value={
                                                    selectedPayment.sectionName
                                                }
                                            />
                                        )}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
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
