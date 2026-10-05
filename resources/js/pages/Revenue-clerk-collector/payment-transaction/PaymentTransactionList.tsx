import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    Ban,
    Clock,
    Eye,
    PhilippinePeso,
    Plus,
    Receipt,
    Shield,
    Sparkles,
    TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import RecordPaymentController from '@/actions/App/Http/Controllers/RevenueClerkCollectorController/PaymentTransaction/RecordPaymentController';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import {
    enqueueOutboxItem,
    generateClientUuid,
    setMasterlistCache,
} from '@/services/offlineDb';
import PaymentSuccessModal from './Dialogs/PaymentSuccessModal';
import ProcessPaymentModal from './Dialogs/ProcessPaymentModal';
import ProcessSecurityDepositModal from './Dialogs/ProcessSecurityDepositModal';
import type { RecordPaymentData } from './handler/RecordPaymentHandler';
import type { Payment } from './payment_types';
import {
    formatCurrency,
    formatFilipinoDate,
    getPaymentStatusRowClasses,
} from './utils';
import ViewModal from './View';

interface PaymentTransactionListProps {
    payments: Payment[];
    activeTab?: 'rentals' | 'deposits';
    recordedPaymentId?: number;
    loading?: boolean;
    hasPendingSecurityDeposit?: boolean;
    onScanNext?: () => void;
    autoOpenFirstOnLoad?: boolean;
    onPaymentRecorded?: () => void;
    onOptimisticPaymentRecorded?: (payment: Payment) => void;
    openPaymentTrigger?: number;
    hideVendorColumn?: boolean;
    targetStallNumber?: string;
    targetRentalId?: number;
}

/** Calculate the next covered month label (e.g., 'Oct 2026') */
function calculateNextMonthLabel(currentCoveredUntil?: string | null): string {
    const months = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
    ];
    if (currentCoveredUntil) {
        const parts = currentCoveredUntil.trim().split(/[\s-]+/);
        if (parts.length >= 2) {
            const mIndex = months.findIndex(
                (m) =>
                    m.toLowerCase() === parts[0].toLowerCase() ||
                    parts[0].toLowerCase().startsWith(m.toLowerCase()),
            );
            let year = parseInt(parts[1], 10);
            if (mIndex !== -1 && !isNaN(year)) {
                const nextMIndex = (mIndex + 1) % 12;
                if (nextMIndex === 0) year += 1;
                return `${months[nextMIndex]} ${year}`;
            }
        }
    }
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
}

/** Clean dot status chip for financial clarity */
function PaymentTypeBadge({ payment }: { payment: Payment }) {
    const type = payment.paymentTransactionType;
    const isVoided = payment.isVoided || payment.status === 'voided';

    if (isVoided) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                Voided
            </span>
        );
    }
    if (type === 'security_deposit' || payment.isPendingSecurityDeposit) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-900/50">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                Security Deposit
            </span>
        );
    }
    if (
        type === 'advance_payment' ||
        payment.isAdvance ||
        payment.status === 'advance'
    ) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                Advance Paid
            </span>
        );
    }
    if (payment.status === 'overdue') {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/50">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                Overdue
            </span>
        );
    }
    if (payment.status === 'partial') {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                Partial Balance
            </span>
        );
    }
    // Default: monthly rental
    return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            Monthly Rent
        </span>
    );
}

function getInitials(name?: string) {
    if (!name) return 'V';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return (parts[0]?.[0] || 'V').toUpperCase();
}

function getMobileCardTheme(payment: Payment) {
    if (payment.isPendingSecurityDeposit || payment.paymentTransactionType === 'security_deposit') {
        return {
            border: 'border-l-[3.5px] border-l-amber-500 border-y border-r border-amber-200/80 dark:border-amber-900/60',
            bg: 'bg-gradient-to-br from-amber-50/60 via-orange-50/20 to-slate-50/60 dark:from-amber-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg: 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 border-amber-200 dark:border-amber-700/60',
            stallBadge: 'bg-amber-100/90 text-amber-950 border-amber-300/80 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-800/80',
        };
    }
    if (payment.status === 'overdue') {
        return {
            border: 'border-l-[3.5px] border-l-rose-500 border-y border-r border-rose-200/80 dark:border-rose-900/60',
            bg: 'bg-gradient-to-br from-rose-50/60 via-rose-50/15 to-slate-50/60 dark:from-rose-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg: 'bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200 border-rose-200 dark:border-rose-700/60',
            stallBadge: 'bg-rose-100/90 text-rose-950 border-rose-300/80 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800/80',
        };
    }
    if (payment.status === 'partial') {
        return {
            border: 'border-l-[3.5px] border-l-orange-500 border-y border-r border-orange-200/80 dark:border-orange-900/60',
            bg: 'bg-gradient-to-br from-orange-50/60 via-amber-50/15 to-slate-50/60 dark:from-orange-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg: 'bg-orange-100 text-orange-900 dark:bg-orange-900/50 dark:text-orange-200 border-orange-200 dark:border-orange-700/60',
            stallBadge: 'bg-orange-100/90 text-orange-950 border-orange-300/80 dark:bg-orange-950/80 dark:text-orange-200 dark:border-orange-800/80',
        };
    }
    if (payment.status === 'advance' || payment.isAdvance || payment.paymentTransactionType === 'advance_payment') {
        return {
            border: 'border-l-[3.5px] border-l-blue-500 border-y border-r border-blue-200/80 dark:border-blue-900/60',
            bg: 'bg-gradient-to-br from-blue-50/60 via-indigo-50/15 to-slate-50/60 dark:from-blue-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg: 'bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-200 border-blue-200 dark:border-blue-700/60',
            stallBadge: 'bg-blue-100/90 text-blue-950 border-blue-300/80 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-800/80',
        };
    }
    if (payment.status === 'completed') {
        return {
            border: 'border-l-[3.5px] border-l-emerald-500 border-y border-r border-emerald-200/70 dark:border-emerald-900/50',
            bg: 'bg-gradient-to-br from-emerald-50/50 via-teal-50/15 to-slate-50/60 dark:from-emerald-950/25 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700/60',
            stallBadge: 'bg-emerald-100/90 text-emerald-950 border-emerald-300/80 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800/80',
        };
    }
    // Default / Pending
    return {
        border: 'border-l-[3.5px] border-l-slate-400 border-y border-r border-slate-200/90 dark:border-gray-800',
        bg: 'bg-gradient-to-br from-slate-100/80 via-slate-50/40 to-white dark:from-slate-900/40 dark:via-[#131622] dark:to-[#11141F]',
        avatarBg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700',
        stallBadge: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    };
}

export default function PaymentTransactionList({
    payments,
    activeTab = 'rentals',
    recordedPaymentId,
    loading = false,
    hasPendingSecurityDeposit = false,
    onScanNext,
    autoOpenFirstOnLoad = false,
    onPaymentRecorded,
    onOptimisticPaymentRecorded,
    openPaymentTrigger = 0,
    hideVendorColumn = false,
    targetStallNumber,
    targetRentalId,
}: PaymentTransactionListProps) {
    const { isOnline } = useConnectionState();
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );
    const [processPaymentModalOpen, setProcessPaymentModalOpen] =
        useState(false);
    const [paymentToProcess, setPaymentToProcess] = useState<Payment | null>(
        null,
    );
    const [securityDepositModalOpen, setSecurityDepositModalOpen] =
        useState(false);
    const [depositPaymentToProcess, setDepositPaymentToProcess] =
        useState<Payment | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Track whether auto open has fired for current payments batch
    const [hasAutoOpened, setHasAutoOpened] = useState(false);

    // Auto-cache active payments roster for offline lookup
    useEffect(() => {
        if (payments && payments.length > 0) {
            setMasterlistCache('rcc_payments_roster', payments);
        }
    }, [payments]);

    // Success Receipt state
    const [successModalOpen, setSuccessModalOpen] = useState(false);
    const [successPaymentData, setSuccessPaymentData] = useState<{
        payment: Payment;
        amountPaid: number;
        paymentMethod: string;
        paymentDate: string;
        notes?: string;
        orNumber?: string;
        isSecurityDeposit: boolean;
        isOfflineQueued?: boolean;
    } | null>(null);

    // Task 3.3: Automatic Post-Payment Receipt Print Trigger
    useEffect(() => {
        if (!recordedPaymentId || payments.length === 0 || successModalOpen) {
            return;
        }

        const match = payments.find(
            (p) =>
                p.paymentId === Number(recordedPaymentId) ||
                p.id === Number(recordedPaymentId),
        );

        if (match) {
            setSuccessPaymentData({
                payment: match,
                amountPaid: match.amountPaid || match.amount,
                paymentMethod: match.paymentMethod || 'cash',
                paymentDate:
                    match.paymentDate || new Date().toISOString().split('T')[0],
                notes: match.description ?? undefined,
                orNumber: (match.orNumber || match.trackingNumber) ?? undefined,
                isSecurityDeposit:
                    match.paymentTransactionType === 'security_deposit',
                isOfflineQueued: false,
            });
            setSuccessModalOpen(true);
        }
    }, [recordedPaymentId, payments, successModalOpen]);

    // Server-side error from the controller (e.g. duplicate payment guard)
    const [paymentServerError, setPaymentServerError] = useState<string | null>(
        null,
    );

    // Check if THIS specific payment's vendor has an unpaid security deposit in the list
    const isDepositRequiredForPayment = (item: Payment) => {
        if (item.isPendingSecurityDeposit) {
            return false;
        }

        return payments.some(
            (p) =>
                String(p.vendorId) === String(item.vendorId) &&
                p.isPendingSecurityDeposit,
        );
    };

    // Automatically launch payment process modal:
    // 1. If a specific stall or rental was scanned/targeted, open that EXACT stall/rental.
    // 2. Otherwise, if vendor has only 1 stall, auto-open it.
    // 3. If vendor has multiple stalls and no specific stall was targeted, do NOT auto-open (let collector choose stall).
    useEffect(() => {
        if (
            !autoOpenFirstOnLoad ||
            loading ||
            payments.length === 0 ||
            hasAutoOpened
        ) {
            return;
        }

        let target: Payment | undefined;

        // 1. Check if exact rental ID was targeted
        if (targetRentalId) {
            target = payments.find(
                (p) => Number(p.id) === Number(targetRentalId),
            );
        }

        // 2. Check if exact stall number was targeted
        if (!target && targetStallNumber) {
            const cleanTargetStall = targetStallNumber
                .toLowerCase()
                .replace(/^stall[\s-_]*/i, '')
                .trim();
            target = payments.find((p) => {
                const currentStall = (p.stallNumber || '')
                    .toLowerCase()
                    .replace(/^stall[\s-_]*/i, '')
                    .trim();
                return currentStall === cleanTargetStall;
            });
        }

        // 3. Fallback: If only 1 stall exists for this vendor, auto-open it
        if (!target && payments.length === 1) {
            const depositRecord = payments.find(
                (p) => p.isPendingSecurityDeposit,
            );
            const unpaidRecord = payments.find((p) => p.status !== 'completed');
            target = depositRecord || unpaidRecord || payments[0];
        }

        // If target resolved, open modal for that exact stall
        if (target) {
            setHasAutoOpened(true);
            if (target.isPendingSecurityDeposit) {
                setDepositPaymentToProcess(target);
                setSecurityDepositModalOpen(true);
            } else {
                setPaymentToProcess(target);
                setProcessPaymentModalOpen(true);
            }
        }
    }, [
        autoOpenFirstOnLoad,
        loading,
        payments,
        hasAutoOpened,
        targetRentalId,
        targetStallNumber,
    ]);

    // Handle manual external trigger (e.g. from Account Status Hero Banner "Accept Advance Payment" button)
    useEffect(() => {
        if (openPaymentTrigger > 0 && payments.length > 0) {
            const firstRecord = payments[0];
            if (firstRecord) {
                if (firstRecord.isPendingSecurityDeposit) {
                    setDepositPaymentToProcess(firstRecord);
                    setSecurityDepositModalOpen(true);
                } else {
                    setPaymentToProcess(firstRecord);
                    setProcessPaymentModalOpen(true);
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openPaymentTrigger]);

    // Reset auto-open flag ONLY when a different vendor / target stall is specifically selected
    useEffect(() => {
        setHasAutoOpened(false);
    }, [targetRentalId, targetStallNumber, recordedPaymentId]);

    const handleRecordPayment = (payment: Payment) => {
        if (payment.isPendingSecurityDeposit) {
            setDepositPaymentToProcess(payment);
            setSecurityDepositModalOpen(true);
        } else {
            // Guard: If security deposit is pending for this vendor, require paying deposit first!
            if (isDepositRequiredForPayment(payment)) {
                return;
            }

            setPaymentServerError(null);
            setPaymentToProcess(payment);
            setProcessPaymentModalOpen(true);
        }
    };

    const handleRecordPaymentSubmit = async (data: RecordPaymentData) => {
        if (!paymentToProcess) {
            return;
        }

        const currentPayment = paymentToProcess;
        const isEffectivelyOffline =
            !isOnline ||
            (typeof navigator !== 'undefined' && !navigator.onLine);

        const saveToOfflineQueue = async () => {
            const clientUuid = data.idempotency_key || generateClientUuid();
            const todayStr = new Date()
                .toISOString()
                .slice(0, 10)
                .replace(/-/g, '');
            const fallbackRef =
                data.or_number ||
                `OFF-${todayStr}-${clientUuid.slice(0, 4).toUpperCase()}`;

            await enqueueOutboxItem({
                client_uuid: clientUuid,
                action_type: 'rcc_payment',
                title: `Payment: ₱${parseFloat(data.amount).toLocaleString()} - ${currentPayment.vendorName}`,
                subtitle: `Stall ${currentPayment.stallNumber || 'N/A'} • Ref: ${fallbackRef}`,
                payload: {
                    rental_id: currentPayment.id,
                    amount: parseFloat(data.amount),
                    payment_method: data.paymentMethod,
                    payment_date: data.paymentDate,
                    or_number: data.or_number || null,
                    notes: data.notes ?? '',
                    payment_tracking_number: fallbackRef,
                },
            });

            // Optimistic in-memory update
            const paidAmount = parseFloat(data.amount);
            const isAdvance =
                currentPayment.status === 'completed' ||
                currentPayment.status === 'advance' ||
                currentPayment.isAdvance ||
                (currentPayment.balance !== undefined &&
                    currentPayment.balance <= 0);

            const nextCoveredMonth = isAdvance
                ? calculateNextMonthLabel(
                      currentPayment.advanceCoveredUntil ||
                          currentPayment.paidMonthName,
                  )
                : currentPayment.advanceCoveredUntil;

            const remainingBalance = isAdvance
                ? 0
                : Math.max(
                      0,
                      (currentPayment.balance ?? currentPayment.amount) -
                          paidAmount,
                  );

            const optimisticPayment: Payment = {
                ...currentPayment,
                paymentRowId: `pay-off-${clientUuid.slice(0, 8)}`,
                paymentId: undefined,
                amount: paidAmount,
                amountPaid: paidAmount,
                balance: remainingBalance,
                status: isAdvance
                    ? 'advance'
                    : remainingBalance <= 0
                      ? 'completed'
                      : 'partial',
                isAdvance: isAdvance,
                paymentTransactionType: isAdvance
                    ? 'advance_payment'
                    : currentPayment.paymentTransactionType || 'monthly_rental',
                advanceCoveredUntil: nextCoveredMonth,
                paidMonthName: nextCoveredMonth,
                paymentDate: data.paymentDate,
                orNumber: fallbackRef,
                trackingNumber: fallbackRef,
                description: isAdvance
                    ? `Monthly rental (Paid in advance until ${nextCoveredMonth})`
                    : currentPayment.description,
            };

            onOptimisticPaymentRecorded?.(optimisticPayment);

            setIsSubmitting(false);
            setPaymentServerError(null);
            setProcessPaymentModalOpen(false);
            setPaymentToProcess(null);
            setSuccessPaymentData({
                payment: optimisticPayment,
                amountPaid: paidAmount,
                paymentMethod: data.paymentMethod,
                paymentDate: data.paymentDate,
                notes: data.notes,
                orNumber: fallbackRef,
                isSecurityDeposit: false,
                isOfflineQueued: true,
            });
            setSuccessModalOpen(true);
            onPaymentRecorded?.();
        };

        if (isEffectivelyOffline) {
            await saveToOfflineQueue();
            return;
        }

        setIsSubmitting(true);

        try {
            router.post(
                RecordPaymentController.url(paymentToProcess.vendorId),
                {
                    rental_id: paymentToProcess.id,
                    amount: parseFloat(data.amount),
                    payment_method: data.paymentMethod,
                    payment_date: data.paymentDate,
                    or_number: data.or_number,
                    notes: data.notes ?? '',
                    idempotency_key: data.idempotency_key,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        setIsSubmitting(false);
                        setPaymentServerError(null);
                        setProcessPaymentModalOpen(false);
                        setPaymentToProcess(null);
                        setSuccessPaymentData({
                            payment: currentPayment,
                            amountPaid: parseFloat(data.amount),
                            paymentMethod: data.paymentMethod,
                            paymentDate: data.paymentDate,
                            notes: data.notes,
                            orNumber: data.or_number,
                            isSecurityDeposit: false,
                            isOfflineQueued: false,
                        });
                        setSuccessModalOpen(true);
                        onPaymentRecorded?.();
                    },
                    onError: (errors) => {
                        setIsSubmitting(false);
                        // If offline during request or network disconnected, fallback to offline queue!
                        if (
                            (typeof navigator !== 'undefined' &&
                                !navigator.onLine) ||
                            errors.error === 'Network Error' ||
                            errors.message === 'Network Error'
                        ) {
                            saveToOfflineQueue();
                            return;
                        }
                        const serverMsg =
                            errors.error ||
                            errors.payment_date ||
                            errors.amount ||
                            errors.message ||
                            Object.values(errors)[0] ||
                            'An error occurred while processing the payment. Please try again.';
                        setPaymentServerError(serverMsg);
                    },
                    onFinish: () => setIsSubmitting(false),
                },
            );
        } catch {
            await saveToOfflineQueue();
        }
    };

    return (
        <>
            {/* Mobile Card View - Single elevated cards without nested wrapper boxes */}
            <div className="lg:hidden space-y-3 pt-2">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-10 opacity-70">
                        <div className="bg-white dark:bg-gray-800 p-3.5 rounded-full mb-3 shadow-xs">
                            <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-600 border-t-transparent dark:border-emerald-400 dark:border-t-transparent"></div>
                        </div>
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Loading payment records...
                        </p>
                    </div>
                ) : payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white/70 dark:bg-gray-800/40">
                        <div className="h-12 w-12 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center mb-3 text-2xl shadow-xs">
                            💳
                        </div>
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            No payment records found
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xs">
                            This vendor has no active or past payment records yet.
                        </p>
                    </div>
                ) : (
                    payments.map((payment) => {
                        const theme = getMobileCardTheme(payment);
                        const initials = getInitials(payment.vendorName);

                        return (
                            <div
                                key={payment.paymentRowId ?? payment.id}
                                className={`rounded-2xl ${theme.border} ${theme.bg} shadow-xs hover:shadow-md transition-all duration-150 p-3.5 sm:p-4 flex flex-col gap-2.5`}
                            >
                                {/* Card Top: Stall Badge + Location & Status Pill */}
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold shrink-0 border ${theme.stallBadge}`}
                                        >
                                            Stall {payment.stallNumber || 'N/A'}
                                        </span>
                                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 truncate">
                                            {payment.locationLabel ||
                                                (payment.sectionName
                                                    ? `${payment.establishment} – ${payment.sectionName}`
                                                    : payment.establishment || 'Public Market')}
                                        </span>
                                    </div>

                                    {payment.isPendingSecurityDeposit ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 shrink-0 shadow-2xs">
                                            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                                            {payment.daysRemaining !== undefined
                                                ? `${payment.daysRemaining}d left`
                                                : 'Action Required'}
                                        </span>
                                    ) : payment.status === 'overdue' ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-200 border border-rose-300 dark:border-rose-700 shrink-0 shadow-2xs">
                                            Overdue
                                        </span>
                                    ) : (
                                        <PaymentTypeBadge payment={payment} />
                                    )}
                                </div>

                                {/* Card Middle: Vendor Avatar + Name & Billing Period */}
                                <div className="flex items-center gap-2.5 min-w-0 pt-0.5">
                                    {!hideVendorColumn && (
                                        <div
                                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border shadow-2xs ${theme.avatarBg}`}
                                        >
                                            {initials}
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        {!hideVendorColumn && (
                                            <h4 className="font-bold text-sm text-gray-900 dark:text-white truncate">
                                                {payment.vendorName}
                                            </h4>
                                        )}
                                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                            {payment.status === 'advance' || payment.isAdvance
                                                ? `Advance paid until ${payment.advanceCoveredUntil || 'Next Cycle'}`
                                                : payment.status === 'completed'
                                                  ? `Settled on ${formatFilipinoDate(payment.paymentDate)}`
                                                  : payment.status === 'partial'
                                                    ? `₱${payment.balance?.toFixed(2)} remaining · Due ${formatFilipinoDate(payment.endDate)}`
                                                    : `Due ${formatFilipinoDate(payment.endDate || payment.intendedStartDate)}`}
                                        </p>
                                    </div>
                                </div>

                                {/* Card Bottom: Amount & Primary Action */}
                                <div className="flex items-center justify-between pt-2.5 border-t border-gray-200/60 dark:border-gray-800/80 gap-3">
                                    <div className="min-w-0">
                                        <span className="text-base font-bold text-gray-900 dark:text-white font-mono tracking-tight block">
                                            {formatCurrency(payment.amount, 'PHP')}
                                        </span>
                                        <p className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 truncate">
                                            {payment.isPendingSecurityDeposit
                                                ? '1-Month Security Deposit'
                                                : payment.status === 'advance' ||
                                                    payment.isAdvance ||
                                                    (payment.status === 'completed' &&
                                                        (!payment.balance || payment.balance <= 0))
                                                  ? 'Paid & Up to Date'
                                                  : payment.status === 'partial'
                                                    ? `₱${payment.balance?.toFixed(2)} Balance`
                                                    : payment.status === 'overdue'
                                                      ? 'Overdue Due'
                                                      : 'Monthly Rate'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 px-2.5 text-xs text-gray-700 dark:text-gray-300 bg-white/90 dark:bg-gray-800/90 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl cursor-pointer shadow-2xs"
                                            onClick={() => setSelectedPayment(payment)}
                                            title="View Details"
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                        </Button>

                                        {payment.isPendingSecurityDeposit ? (
                                            <Button
                                                size="sm"
                                                className="h-9 px-3.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs rounded-xl transition-all cursor-pointer ring-1 ring-amber-500/20"
                                                onClick={() => handleRecordPayment(payment)}
                                            >
                                                <Receipt className="h-3.5 w-3.5 mr-1" />
                                                Record Deposit
                                            </Button>
                                        ) : payment.status === 'completed' ||
                                          payment.status === 'advance' ||
                                          payment.isAdvance ? (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-9 px-3 text-xs font-bold border-indigo-300 text-indigo-800 bg-indigo-50/90 hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-300 rounded-xl transition-all cursor-pointer shadow-2xs"
                                                onClick={() => handleRecordPayment(payment)}
                                            >
                                                <Plus className="h-3.5 w-3.5 mr-1 text-indigo-600 dark:text-indigo-400" />
                                                Advance
                                            </Button>
                                        ) : (
                                            <Button
                                                size="sm"
                                                className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs rounded-xl transition-all cursor-pointer"
                                                onClick={() => handleRecordPayment(payment)}
                                            >
                                                <Receipt className="h-3.5 w-3.5 mr-1" />
                                                {payment.status === 'partial' ? 'Pay Balance' : 'Collect'}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Desktop Table View - Hidden on mobile, shown on lg screens */}
            <div className="hidden lg:block">
                <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto max-h-150 overflow-y-auto">
                        <Table className="w-full">
                            <TableHeader className="bg-gray-50/80 dark:bg-gray-900/60 backdrop-blur-xs sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700">
                                <TableRow className="hover:bg-transparent">
                                    {activeTab === 'deposits' ? (
                                        <>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 min-w-[200px]">
                                                Approved Vendor
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 min-w-[170px]">
                                                Assigned Stall & Section
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[140px]">
                                                Security Deposit Due
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[150px]">
                                                5-Day Expiry Window
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[130px]">
                                                Action
                                            </TableHead>
                                        </>
                                    ) : (
                                        <>
                                            {!hideVendorColumn && (
                                                <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 min-w-[200px]">
                                                    Vendor & Stall
                                                </TableHead>
                                            )}
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[130px]">
                                                OR / Ref No.
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[130px]">
                                                Date / Billing Period
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[130px]">
                                                Type & Status
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[120px]">
                                                Amount Paid
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2.5 px-3 text-center min-w-[130px]">
                                                Actions
                                            </TableHead>
                                        </>
                                    )}
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={
                                                activeTab === 'deposits'
                                                    ? 5
                                                    : hideVendorColumn
                                                      ? 5
                                                      : 6
                                            }
                                            className="h-32 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center py-6 sm:py-8 opacity-60">
                                                <div className="bg-gray-100 dark:bg-gray-800 p-3 sm:p-4 rounded-full mb-2 sm:mb-3">
                                                    <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-blue-600 dark:border-blue-400"></div>
                                                </div>
                                                <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    Loading...
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : payments.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={
                                                activeTab === 'deposits'
                                                    ? 5
                                                    : hideVendorColumn
                                                      ? 5
                                                      : 6
                                            }
                                            className="h-32 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center py-6 sm:py-8 opacity-60">
                                                <div className="bg-gray-100 dark:bg-gray-800 p-3 sm:p-4 rounded-full mb-2 sm:mb-3">
                                                    <div className="text-gray-400 dark:text-gray-600 text-xl sm:text-2xl">
                                                        💳
                                                    </div>
                                                </div>
                                                <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    No payments found
                                                </p>
                                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                                    Try adjusting your search or
                                                    filters.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    payments.map((payment) => (
                                        <TableRow
                                            key={
                                                payment.paymentRowId ??
                                                payment.id
                                            }
                                            className={`group transition-colors duration-200 cursor-pointer ${getPaymentStatusRowClasses(payment.status, payment.isPendingSecurityDeposit)}`}
                                            onClick={() =>
                                                setSelectedPayment(payment)
                                            }
                                        >
                                            {activeTab === 'deposits' ? (
                                                <>
                                                    <TableCell className="py-2.5 px-3">
                                                        <div className="flex items-center gap-2.5">
                                                            <Avatar className="h-7 w-7 border border-amber-200 dark:border-amber-800">
                                                                <AvatarFallback className="bg-amber-100 text-amber-900 text-xs font-bold dark:bg-amber-950 dark:text-amber-300">
                                                                    {payment
                                                                        .vendorName[0] ||
                                                                        'V'}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate block">
                                                                    {
                                                                        payment.vendorName
                                                                    }
                                                                </span>
                                                                <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate block">
                                                                    {payment.vendorContact &&
                                                                    payment.vendorContact !==
                                                                        '-'
                                                                        ? payment.vendorContact
                                                                        : payment.vendorEmail}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-2.5 px-3">
                                                        <div className="space-y-0.5">
                                                            <span className="inline-flex items-center gap-1 font-bold text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                                                                Stall #
                                                                {
                                                                    payment.stallNumber
                                                                }
                                                            </span>
                                                            <span className="text-[11px] text-slate-600 dark:text-slate-400 block truncate">
                                                                {payment.locationLabel ||
                                                                    (payment.sectionName
                                                                        ? `${payment.establishment} – ${payment.sectionName}`
                                                                        : payment.establishment ||
                                                                          '-')}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-2.5 px-3 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <span className="text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-300 font-mono">
                                                                {formatCurrency(
                                                                    payment.amount,
                                                                )}
                                                            </span>
                                                            <span className="text-[10px] text-slate-400 font-medium">
                                                                1-Month Advance
                                                                Deposit
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-2.5 px-3 text-center">
                                                        <div className="flex flex-col items-center gap-1">
                                                            {payment.daysRemaining !==
                                                                undefined &&
                                                            payment.daysRemaining <=
                                                                1 ? (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                                                                    <AlertTriangle className="w-3 h-3 text-rose-600 animate-pulse" />
                                                                    {payment.daysRemaining ===
                                                                    0
                                                                        ? 'Expires Today'
                                                                        : '1 Day Left'}
                                                                </span>
                                                            ) : payment.daysRemaining !==
                                                                  undefined &&
                                                              payment.daysRemaining <=
                                                                  3 ? (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                                                                    <Clock className="w-3 h-3 text-amber-600" />
                                                                    {
                                                                        payment.daysRemaining
                                                                    }{' '}
                                                                    Days Left
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                                                                    <Clock className="w-3 h-3 text-slate-500" />
                                                                    {payment.daysRemaining ??
                                                                        5}{' '}
                                                                    Days Left
                                                                </span>
                                                            )}
                                                            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                                                                Due{' '}
                                                                {formatFilipinoDate(
                                                                    payment.securityDepositDueAt ||
                                                                        payment.intendedStartDate,
                                                                )}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell
                                                        className="py-2.5 px-3 text-center"
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Button
                                                                size="sm"
                                                                className="h-8 px-3 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs rounded-xl cursor-pointer gap-1.5 ring-2 ring-amber-500/20"
                                                                onClick={() =>
                                                                    handleRecordPayment(
                                                                        payment,
                                                                    )
                                                                }
                                                            >
                                                                <Receipt className="w-3.5 h-3.5" />
                                                                Record Deposit
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-8 px-2.5 text-xs text-slate-700 dark:text-slate-300 rounded-xl"
                                                                onClick={() =>
                                                                    setSelectedPayment(
                                                                        payment,
                                                                    )
                                                                }
                                                            >
                                                                <Eye className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </>
                                            ) : (
                                                <>
                                                    {!hideVendorColumn && (
                                                        <TableCell className="py-2.5 px-3">
                                                            <div className="flex items-center gap-2.5">
                                                                <Avatar className="h-7 w-7 border border-slate-200 dark:border-slate-700">
                                                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                                        {payment
                                                                            .vendorName[0] ||
                                                                            'V'}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div className="min-w-0">
                                                                    <div className="flex items-center gap-1.5">
                                                                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                                                                            {
                                                                                payment.vendorName
                                                                            }
                                                                        </span>
                                                                        <span className="text-[10px] px-1.5 py-0.2 rounded font-semibold bg-blue-100/70 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 shrink-0">
                                                                            Stall
                                                                            #
                                                                            {
                                                                                payment.stallNumber
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                                                                        {payment.locationLabel ||
                                                                            (payment.sectionName
                                                                                ? `${payment.establishment} – ${payment.sectionName}`
                                                                                : payment.establishment ||
                                                                                  '-')}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                    )}
                                                    <TableCell className="py-2.5 px-3 text-center">
                                                        <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                                                            {payment.orNumber ||
                                                                payment.trackingNumber ||
                                                                payment.referenceNumber ||
                                                                '—'}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="py-2.5 px-3 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                                                {payment.paymentDate
                                                                    ? formatFilipinoDate(
                                                                          payment.paymentDate,
                                                                      )
                                                                    : '—'}
                                                            </span>
                                                            {payment.paidMonthName && (
                                                                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                                                                    {
                                                                        payment.paidMonthName
                                                                    }
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-2.5 px-3 text-center">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <PaymentTypeBadge
                                                                payment={
                                                                    payment
                                                                }
                                                            />
                                                            {payment.isVoided ||
                                                            payment.status ===
                                                                'voided' ? (
                                                                <span className="text-[10px] text-rose-600 font-bold">
                                                                    Voided
                                                                </span>
                                                            ) : payment.status ===
                                                              'completed' ? (
                                                                <span className="text-[10px] text-emerald-600 font-bold">
                                                                    Settled
                                                                </span>
                                                            ) : payment.status ===
                                                                  'advance' ||
                                                              payment.isAdvance ? (
                                                                <span className="text-[10px] text-indigo-600 font-bold">
                                                                    In Advance
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] text-amber-600 font-bold">
                                                                    Partial
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-2.5 px-3 text-center">
                                                        <div className="flex flex-col items-center">
                                                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                                                                {formatCurrency(
                                                                    payment.amountPaid ||
                                                                        payment.amount,
                                                                )}
                                                            </span>
                                                            <span className="text-[10px] uppercase font-semibold text-slate-400">
                                                                {payment.paymentMethod ||
                                                                    'cash'}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell
                                                        className="py-2.5 px-3 text-center"
                                                        onClick={(e) =>
                                                            e.stopPropagation()
                                                        }
                                                    >
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            {payment.status ===
                                                                'completed' ||
                                                            payment.status ===
                                                                'advance' ||
                                                            payment.isAdvance ? (
                                                                <Button
                                                                    size="sm"
                                                                    variant="outline"
                                                                    className="h-8 px-2.5 text-xs font-semibold border-indigo-200 text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300 rounded-xl cursor-pointer"
                                                                    onClick={() =>
                                                                        handleRecordPayment(
                                                                            payment,
                                                                        )
                                                                    }
                                                                >
                                                                    <Plus className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                                                                    Advance
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    size="sm"
                                                                    className="h-8 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs cursor-pointer"
                                                                    onClick={() =>
                                                                        handleRecordPayment(
                                                                            payment,
                                                                        )
                                                                    }
                                                                >
                                                                    <Receipt className="w-3.5 h-3.5 mr-1" />
                                                                    {payment.status ===
                                                                    'partial'
                                                                        ? 'Pay Balance'
                                                                        : 'Record'}
                                                                </Button>
                                                            )}
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-8 px-2.5 text-xs text-slate-700 dark:text-slate-300 rounded-xl"
                                                                onClick={() =>
                                                                    setSelectedPayment(
                                                                        payment,
                                                                    )
                                                                }
                                                            >
                                                                <Eye className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </>
                                            )}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>

            {selectedPayment && (
                <ViewModal
                    payment={selectedPayment}
                    isOpen={!!selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                    onPaymentVoided={() => {
                        setSelectedPayment(null);
                        onPaymentRecorded?.();
                    }}
                />
            )}

            <ProcessPaymentModal
                isOpen={processPaymentModalOpen}
                onClose={() => {
                    setProcessPaymentModalOpen(false);
                    setPaymentToProcess(null);
                    setPaymentServerError(null);
                }}
                onSubmit={handleRecordPaymentSubmit}
                payment={paymentToProcess}
                loading={isSubmitting}
                serverError={paymentServerError}
            />

            <ProcessSecurityDepositModal
                isOpen={securityDepositModalOpen}
                onClose={() => {
                    setSecurityDepositModalOpen(false);
                    setDepositPaymentToProcess(null);
                }}
                payment={depositPaymentToProcess}
                onSuccess={(payment, amount, method, date, notes, orNumber) => {
                    const optimisticPayment: Payment = {
                        ...payment,
                        isPendingSecurityDeposit: false,
                        status: 'completed',
                        paymentTransactionType: 'security_deposit',
                        amountPaid: amount,
                        balance: 0,
                        paymentDate: date,
                        orNumber: orNumber,
                        trackingNumber: orNumber,
                    };
                    onOptimisticPaymentRecorded?.(optimisticPayment);
                    setDepositPaymentToProcess(null);
                    setSuccessPaymentData({
                        payment: optimisticPayment,
                        amountPaid: amount,
                        paymentMethod: method,
                        paymentDate: date,
                        notes,
                        orNumber,
                        isSecurityDeposit: true,
                        isOfflineQueued: !isOnline,
                    });
                    setSuccessModalOpen(true);
                    onPaymentRecorded?.();
                }}
            />

            {successPaymentData && (
                <PaymentSuccessModal
                    isOpen={successModalOpen}
                    onClose={() => {
                        setSuccessModalOpen(false);
                        setSuccessPaymentData(null);
                    }}
                    payment={successPaymentData.payment}
                    amountPaid={successPaymentData.amountPaid}
                    paymentMethod={successPaymentData.paymentMethod}
                    paymentDate={successPaymentData.paymentDate}
                    notes={successPaymentData.notes}
                    orNumber={successPaymentData.orNumber}
                    isSecurityDeposit={successPaymentData.isSecurityDeposit}
                    isOfflineQueued={successPaymentData.isOfflineQueued}
                    onScanNext={onScanNext}
                />
            )}
        </>
    );
}
