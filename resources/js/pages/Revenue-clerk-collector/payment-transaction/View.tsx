import {
    AlertTriangle,
    Banknote,
    Building2,
    Calendar,
    CreditCard,
    FileText,
    Mail,
    MapPin,
    PhilippinePeso,
    Phone,
    QrCode,
    Receipt,
    ShieldCheck,
    Store,
    Trash2,
    User,
    X,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import VoidPaymentModal from './Dialogs/VoidPaymentModal';
import type { Payment } from './payment_types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface ViewModalProps {
    payment: Payment | null;
    isOpen: boolean;
    onClose: () => void;
    onPaymentVoided?: () => void;
}

function StatusPill({
    status,
    isPendingSecurityDeposit,
    balance,
}: {
    status?: string;
    isPendingSecurityDeposit?: boolean;
    balance?: number;
}) {
    if (isPendingSecurityDeposit) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-700 shadow-2xs">
                <AlertTriangle className="h-3 w-3 text-amber-600 dark:text-amber-400 shrink-0" />
                Action Required: Deposit Due
            </span>
        );
    }

    const s = (status ?? 'pending').toLowerCase();
    const hasRemainingBalance = balance !== undefined && Number(balance) > 0;

    const cfg = {
        completed: {
            dot: 'bg-emerald-500 dark:bg-emerald-400',
            text: 'text-emerald-700 dark:text-emerald-300',
            bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800',
            label: 'Fully Paid',
        },
        advance: {
            dot: 'bg-blue-500 dark:bg-blue-400',
            text: 'text-blue-700 dark:text-blue-300',
            bg: 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800',
            label: 'Paid in Advance',
        },
        partial: {
            dot: 'bg-amber-500 dark:bg-amber-400',
            text: 'text-amber-700 dark:text-amber-300',
            bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800',
            label: 'Partial',
        },
        overdue: {
            dot: 'bg-red-500 dark:bg-red-400',
            text: 'text-red-700 dark:text-red-300',
            bg: 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800',
            label: 'Overdue',
        },
        pending: {
            dot: 'bg-amber-500 dark:bg-amber-400',
            text: 'text-amber-700 dark:text-amber-300',
            bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800',
            label: 'Pending',
        },
        voided: {
            dot: 'bg-rose-500 dark:bg-rose-400',
            text: 'text-rose-700 dark:text-rose-300',
            bg: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800',
            label: 'Voided',
        },
    }[s] ?? {
        dot: 'bg-amber-500 dark:bg-amber-400',
        text: 'text-amber-700 dark:text-amber-300',
        bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800',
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

function PaymentMethodBadge({ method }: { method?: string }) {
    if (!method) return <span>—</span>;

    const m = method.toLowerCase();
    const iconMap: Record<
        string,
        { icon: typeof Banknote; label: string; bg: string; text: string }
    > = {
        cash: {
            icon: Banknote,
            label: 'Cash',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
            text: 'text-emerald-700 dark:text-emerald-300',
        },
        gcash: {
            icon: QrCode,
            label: 'GCash',
            bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800',
            text: 'text-blue-700 dark:text-blue-300',
        },
        bank_transfer: {
            icon: Building2,
            label: 'Bank Transfer',
            bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800',
            text: 'text-indigo-700 dark:text-indigo-300',
        },
        check: {
            icon: Receipt,
            label: 'Check',
            bg: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800',
            text: 'text-purple-700 dark:text-purple-300',
        },
    };

    const item = iconMap[m] || {
        icon: CreditCard,
        label: method,
        bg: 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
        text: 'text-slate-700 dark:text-slate-300',
    };
    const Icon = item.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${item.bg} ${item.text}`}
        >
            <Icon size={13} />
            {item.label}
        </span>
    );
}

function Field({
    icon,
    label,
    value,
    colSpan,
    customValue,
}: {
    icon: React.ReactNode;
    label: string;
    value?: string | null;
    colSpan?: string;
    customValue?: React.ReactNode;
}) {
    return (
        <div
            className={`flex flex-col gap-1 rounded-xl bg-white dark:bg-[#11141F] border border-slate-200 dark:border-slate-800 px-3 py-2.5 ${colSpan ?? ''}`}
        >
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="text-slate-400 dark:text-slate-500 shrink-0">
                    {icon}
                </span>
                {label}
            </span>
            {customValue ? (
                customValue
            ) : (
                <span className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug break-words">
                    {value || '—'}
                </span>
            )}
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="col-span-2 sm:col-span-3 flex items-center gap-2 pt-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-emerald-100 dark:bg-emerald-950/60" />
        </div>
    );
}

export default function ViewModal({
    payment,
    isOpen,
    onClose,
    onPaymentVoided,
}: ViewModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'rental'>(
        'overview',
    );
    const [voidModalOpen, setVoidModalOpen] = useState(false);

    const fullName = payment?.vendorName ?? '';
    const initials = fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

    const isVoided = Boolean(payment?.isVoided || payment?.status === 'voided');
    const status = isVoided ? 'voided' : (payment?.status ?? 'pending');
    const overdueBalance = payment?.overdueBalance ?? 0;

    const rawPaid = Number(
        payment?.amountPaid ?? payment?.paymentAmount ?? payment?.amount ?? 0,
    );
    const effectivePaid = isVoided ? 0 : rawPaid;
    const effectiveBalance = isVoided
        ? 0
        : Math.max(0, Number(payment?.balance ?? 0));
    const computedTotal = effectivePaid + effectiveBalance;
    const totalAmount = payment?.totalAmount
        ? Number(payment.totalAmount)
        : computedTotal > 0
          ? computedTotal
          : Number(payment?.amount ?? 0);

    const amountPaid = effectivePaid;
    const balance = isVoided
        ? Number(payment?.balance ?? 0)
        : payment?.status === 'partial' && Number(payment?.balance ?? 0) > 0
          ? Number(payment.balance)
          : totalAmount >= amountPaid
            ? totalAmount - amountPaid
            : effectiveBalance;

    const displayTotalAmount =
        payment?.status === 'partial' &&
        balance > 0 &&
        totalAmount <= amountPaid
            ? amountPaid + balance
            : totalAmount;

    const paidPercentage = isVoided
        ? 0
        : displayTotalAmount > 0
          ? Math.min(
                100,
                Math.max(
                    0,
                    Math.round((amountPaid / displayTotalAmount) * 100),
                ),
            )
          : balance === 0
            ? 100
            : 0;

    const resetOnClose = (open: boolean) => {
        if (!open) {
            setActiveTab('overview');
            onClose();
        }
    };

    const statusCardClass = payment?.isPendingSecurityDeposit
        ? 'bg-amber-50/90 border-amber-300 dark:bg-amber-950/30 dark:border-amber-800/80'
        : isVoided
          ? 'bg-rose-50/80 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/60'
          : status === 'completed'
            ? 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/60'
            : status === 'overdue'
              ? 'bg-red-50/80 border-red-200 dark:bg-red-950/20 dark:border-red-900/60'
              : 'bg-amber-50/80 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/60';

    const statusIconClass = payment?.isPendingSecurityDeposit
        ? 'text-amber-600 dark:text-amber-400'
        : status === 'completed'
          ? 'text-emerald-600 dark:text-emerald-400'
          : status === 'overdue'
            ? 'text-red-600 dark:text-red-400'
            : 'text-amber-600 dark:text-amber-400';

    return (
        <Dialog open={isOpen} onOpenChange={resetOnClose}>
            <DialogContent
                showCloseButton={false}
                className="w-[calc(100vw-1.25rem)] max-h-[92vh] sm:max-h-[90vh] sm:max-w-2xl lg:max-w-3xl overflow-hidden bg-slate-50 dark:bg-[#0B0D14] p-0 gap-0 rounded-2xl flex flex-col border border-gray-200/80 dark:border-gray-800 shadow-2xl"
            >
                {/* ── Header ── */}
                <DialogHeader className="relative overflow-hidden shrink-0 px-4 sm:px-5 py-3 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-gradient-to-r from-emerald-600 via-emerald-600 to-teal-700 text-white">
                    <div className="relative flex items-center justify-between gap-2">
                        {/* Avatar + Title & Stall Info */}
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <div className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xs shrink-0 font-bold text-xs text-white">
                                {initials || '?'}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <DialogTitle className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                                        {fullName || 'Payment Details'}
                                    </DialogTitle>
                                    <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white uppercase tracking-wider">
                                        Stall {payment?.stallNumber || 'N/A'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[11px] text-emerald-100 font-medium truncate mt-0.5">
                                    <span className="truncate opacity-90">
                                        {payment?.locationLabel ||
                                            payment?.establishment ||
                                            'Public Market'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Close button */}
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-colors cursor-pointer shrink-0"
                            title="Close"
                            aria-label="Close dialog"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Navigation Tabs & Status Bar */}
                    <div className="flex items-center justify-between gap-2 pt-2.5 mt-2 border-t border-white/15">
                        <div className="flex items-center gap-1 rounded-lg bg-black/20 p-0.5">
                            {[
                                {
                                    key: 'overview' as const,
                                    label: 'Overview',
                                    icon: (
                                        <CreditCard className="w-3.5 h-3.5" />
                                    ),
                                },
                                {
                                    key: 'rental' as const,
                                    label: 'Rental Info',
                                    icon: <Store className="w-3.5 h-3.5" />,
                                },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold transition-all duration-150 cursor-pointer ${
                                        activeTab === tab.key
                                            ? 'bg-white text-emerald-900 shadow-xs'
                                            : 'text-white/80 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    {tab.icon}
                                    <span>{tab.label}</span>
                                </button>
                            ))}
                        </div>

                        <StatusPill
                            status={status}
                            isPendingSecurityDeposit={
                                payment?.isPendingSecurityDeposit
                            }
                            balance={balance}
                        />
                    </div>
                </DialogHeader>

                {/* ── Scrollable Body ── */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-4">
                    {/* ═══ TAB 1: Overview ═══ */}
                    {activeTab === 'overview' && (
                        <div className="space-y-4">
                            {/* Action Required: Pending Security Deposit Banner */}
                            {payment?.isPendingSecurityDeposit && (
                                <div className="rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/90 dark:bg-amber-950/40 p-3.5 flex items-start gap-3 shadow-2xs">
                                    <div className="p-2 rounded-lg bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0 mt-0.5">
                                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h4 className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100">
                                                Action Required: Initial
                                                Security Deposit Pending
                                            </h4>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-600 text-white shadow-2xs">
                                                {typeof payment.daysRemaining ===
                                                    'number' &&
                                                !isNaN(payment.daysRemaining)
                                                    ? `${payment.daysRemaining} days remaining`
                                                    : '5-day deadline'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-amber-900/80 dark:text-amber-300/90 mt-1 leading-relaxed">
                                            This is a newly approved vendor
                                            tenancy. The 1-month advance
                                            security deposit (
                                            {formatCurrency(
                                                payment.amount,
                                                'PHP',
                                            )}
                                            ) must be recorded before the vendor
                                            can activate their stall and
                                            commence operations.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {isVoided && (
                                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-200 text-xs">
                                    <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                                    <span>
                                        This payment record has been voided. All
                                        collected amounts are cancelled and
                                        reversed.
                                    </span>
                                </div>
                            )}

                            {/* Financial Hero Summary Card */}
                            <div className="bg-white dark:bg-[#11141F] rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                        Payment Summary
                                    </span>
                                    <span
                                        className={`text-xs font-semibold ${
                                            isVoided
                                                ? 'text-rose-600 dark:text-rose-400'
                                                : 'text-emerald-600 dark:text-emerald-400'
                                        }`}
                                    >
                                        {isVoided
                                            ? 'Voided (0% Effective)'
                                            : `${paidPercentage}% Paid`}
                                    </span>
                                </div>

                                <div className="grid grid-cols-3 gap-2 py-1">
                                    <div>
                                        <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wide font-medium">
                                            Total Amount
                                        </p>
                                        <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                                            {formatCurrency(
                                                displayTotalAmount,
                                                'PHP',
                                            )}
                                        </p>
                                    </div>
                                    <div className="border-l border-slate-100 dark:border-slate-800 pl-3">
                                        <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wide font-medium">
                                            Amount Paid
                                        </p>
                                        <p
                                            className={`text-sm sm:text-base font-bold mt-0.5 ${isVoided ? 'text-slate-400 line-through' : 'text-emerald-600 dark:text-emerald-400'}`}
                                        >
                                            {formatCurrency(amountPaid, 'PHP')}
                                        </p>
                                    </div>
                                    <div className="border-l border-slate-100 dark:border-slate-800 pl-3">
                                        <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wide font-medium">
                                            Balance
                                        </p>
                                        <p
                                            className={`text-sm sm:text-base font-bold mt-0.5 ${
                                                isVoided
                                                    ? 'text-slate-400'
                                                    : balance > 0
                                                      ? 'text-amber-600 dark:text-amber-400'
                                                      : 'text-slate-400'
                                            }`}
                                        >
                                            {formatCurrency(balance, 'PHP')}
                                        </p>
                                    </div>
                                </div>

                                {/* Visual Progress Bar */}
                                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-500 rounded-full ${
                                            isVoided
                                                ? 'bg-rose-500/70'
                                                : 'bg-emerald-500'
                                        }`}
                                        style={{ width: `${paidPercentage}%` }}
                                    />
                                </div>
                            </div>
                            {/* Details Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                                <SectionLabel>Vendor Information</SectionLabel>

                                <Field
                                    icon={<User size={12} />}
                                    label="Vendor Name"
                                    value={payment?.vendorName}
                                    colSpan="col-span-2 sm:col-span-1"
                                />
                                <Field
                                    icon={<Mail size={12} />}
                                    label="Email Address"
                                    value={payment?.vendorEmail}
                                />
                                <Field
                                    icon={<Phone size={12} />}
                                    label="Contact Number"
                                    value={payment?.vendorContact}
                                />

                                <SectionLabel>Transaction Details</SectionLabel>

                                <Field
                                    icon={<FileText size={12} />}
                                    label="Official Receipt (OR) #"
                                    value={
                                        payment?.orNumber || 'Pending Issuance'
                                    }
                                    colSpan="col-span-2 sm:col-span-1"
                                />
                                <Field
                                    icon={<FileText size={12} />}
                                    label="Contract Reference #"
                                    value={payment?.referenceNumber}
                                    colSpan="col-span-2 sm:col-span-1"
                                />
                                <Field
                                    icon={<CreditCard size={12} />}
                                    label="Payment Method"
                                    customValue={
                                        <PaymentMethodBadge
                                            method={payment?.paymentMethod}
                                        />
                                    }
                                />
                                <Field
                                    icon={<Calendar size={12} />}
                                    label="Payment Date"
                                    value={formatFilipinoDate(
                                        payment?.paymentDate,
                                    )}
                                />

                                <Field
                                    icon={<User size={12} />}
                                    label="Recorded By"
                                    value={payment?.recordedBy?.username}
                                />
                                <Field
                                    icon={<Store size={12} />}
                                    label="Stall Number"
                                    value={
                                        payment?.stallNumber
                                            ? `Stall ${payment.stallNumber}`
                                            : 'N/A'
                                    }
                                />
                                <Field
                                    icon={<Building2 size={12} />}
                                    label="Establishment"
                                    value={payment?.establishment}
                                />
                            </div>

                            {/* Payment Status Card */}
                            <div
                                className={`rounded-xl border p-3.5 ${statusCardClass}`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck
                                            size={16}
                                            className={statusIconClass}
                                        />
                                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                            Status Overview
                                        </span>
                                    </div>
                                    <StatusPill
                                        status={status}
                                        isPendingSecurityDeposit={
                                            payment?.isPendingSecurityDeposit
                                        }
                                        balance={balance}
                                    />
                                </div>

                                {payment?.isPendingSecurityDeposit ? (
                                    <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed font-medium">
                                        1-month advance security deposit is
                                        required for this newly assigned stall.
                                        Collection must be recorded within 5
                                        days to activate stall access.
                                    </p>
                                ) : status === 'completed' ? (
                                    <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                                        Payment has been recorded successfully
                                        by{' '}
                                        <span className="font-semibold">
                                            {payment?.recordedBy?.username ??
                                                'system'}
                                        </span>
                                        . No outstanding balance remaining.
                                    </p>
                                ) : null}

                                {status === 'partial' && (
                                    <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                                        Partial payment received. Remaining
                                        balance of{' '}
                                        <span className="font-semibold">
                                            {formatCurrency(balance, 'PHP')}
                                        </span>{' '}
                                        is pending collection.
                                    </p>
                                )}

                                {status === 'overdue' && (
                                    <p className="text-xs text-red-800 dark:text-red-300 leading-relaxed">
                                        This rental billing is overdue. Please
                                        coordinate with the vendor for immediate
                                        payment.
                                    </p>
                                )}

                                {status === 'pending' && (
                                    <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                                        No payment has been recorded yet for
                                        this billing cycle.
                                    </p>
                                )}
                            </div>

                            {payment?.description && (
                                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11141F] px-3.5 py-3">
                                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                                        <FileText size={12} />
                                        Notes / Description
                                    </span>
                                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                                        {payment.description}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ═══ TAB 2: Rental Info ═══ */}
                    {activeTab === 'rental' && (
                        <div className="flex flex-col gap-3.5">
                            {/* Stall details card */}
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11141F] overflow-hidden">
                                <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-50/60 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40">
                                    <Store
                                        size={14}
                                        className="text-emerald-600 dark:text-emerald-400"
                                    />
                                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                                        Stall & Location Details
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 p-3.5">
                                    <Field
                                        icon={<Store size={12} />}
                                        label="Stall Number"
                                        value={payment?.stallNumber}
                                    />
                                    <Field
                                        icon={<Building2 size={12} />}
                                        label="Establishment"
                                        value={payment?.establishment}
                                    />
                                    <Field
                                        icon={<MapPin size={12} />}
                                        label="Section"
                                        value={payment?.sectionName}
                                    />
                                    <Field
                                        icon={<PhilippinePeso size={12} />}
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
                                        icon={<Store size={12} />}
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
                                        icon={<FileText size={12} />}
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
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11141F] overflow-hidden">
                                <div className="px-4 py-2.5 bg-emerald-600 dark:bg-emerald-800">
                                    <p className="text-xs font-semibold uppercase tracking-wider text-white">
                                        Active Contract Period
                                    </p>
                                </div>

                                <div className="p-3.5 space-y-3">
                                    <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-100 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-[#0B0D14]">
                                        <div className="px-3.5 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                                                Start Date
                                            </p>
                                            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                                {formatFilipinoDate(
                                                    payment?.startDate,
                                                )}
                                            </p>
                                        </div>
                                        <div className="px-3.5 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">
                                                End Date
                                            </p>
                                            <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                                                {formatFilipinoDate(
                                                    payment?.endDate,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {payment?.sectionDescription && (
                                        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0D14] px-3.5 py-2.5">
                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                                                Section Description
                                            </p>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                                {payment.sectionDescription}
                                            </p>
                                        </div>
                                    )}

                                    {payment?.rentalNotes && (
                                        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0D14] px-3.5 py-2.5">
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
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                <div className="shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11141F]">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-none min-w-0">
                            {payment?.id &&
                            (payment?.orNumber ||
                                payment?.status === 'completed' ||
                                payment?.status === 'partial' ||
                                payment?.status === 'advance') &&
                            !payment?.isPendingSecurityDeposit ? (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        window.open(
                                            `/rcc/payment-transaction/${payment.id}/receipt/pdf`,
                                            '_blank',
                                        )
                                    }
                                    className="rounded-xl h-9 px-3 text-xs font-semibold border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-pointer shrink-0"
                                >
                                    <Receipt className="w-3.5 h-3.5 sm:mr-1.5" />
                                    <span className="hidden sm:inline">
                                        Official Receipt (PDF)
                                    </span>
                                    <span className="sm:hidden">OR PDF</span>
                                </Button>
                            ) : null}

                            {payment?.paymentId &&
                                payment?.status !== 'pending' &&
                                !payment?.isVoided &&
                                payment?.status !== 'voided' && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setVoidModalOpen(true)}
                                        className="rounded-xl h-9 px-3 text-xs font-semibold border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-900/50 cursor-pointer shrink-0"
                                    >
                                        <Trash2 className="w-3.5 h-3.5 sm:mr-1.5 text-rose-600" />
                                        <span className="hidden sm:inline">
                                            Void Payment
                                        </span>
                                        <span className="sm:hidden">Void</span>
                                    </Button>
                                )}
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onClose}
                            className="rounded-xl h-9 px-4 text-xs font-semibold shrink-0 cursor-pointer"
                        >
                            Close
                        </Button>
                    </div>
                </div>
            </DialogContent>

            {/* Void Confirmation Modal */}
            {payment?.paymentId && (
                <VoidPaymentModal
                    isOpen={voidModalOpen}
                    onClose={() => setVoidModalOpen(false)}
                    paymentId={payment.paymentId}
                    orNumber={payment.orNumber}
                    amount={payment.amountPaid || payment.amount}
                    vendorName={payment.vendorName}
                    onSuccess={() => {
                        setVoidModalOpen(false);
                        onClose();
                        onPaymentVoided?.();
                    }}
                />
            )}
        </Dialog>
    );
}
