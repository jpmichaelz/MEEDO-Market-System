import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import RecordPaymentController from '@/actions/App/Http/Controllers/RevenueClerkCollectorController/PaymentTransaction/RecordPaymentController';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import {
    calculatePaymentBreakdown,
    type RecordPaymentData,
} from '@/pages/Revenue-clerk-collector/payment-transaction/handler/RecordPaymentHandler';
import type { Payment } from '@/pages/Revenue-clerk-collector/payment-transaction/payment_types';
import {
    enqueueOutboxItem,
    generateClientUuid,
} from '@/services/offlineDb';

function calculateNextMonthLabel(currentCoveredUntil?: string | null): string {
    const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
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

export interface UseRecordPaymentFlowOptions {
    payments?: Payment[];
    recordedPaymentId?: number | string;
    onPaymentSuccess?: (payment: Payment) => void;
}

export function useRecordPaymentFlow({
    payments = [],
    recordedPaymentId,
    onPaymentSuccess,
}: UseRecordPaymentFlowOptions = {}) {
    const { isOnline } = useConnectionState();

    const [paymentToProcess, setPaymentToProcess] = useState<Payment | null>(null);
    const [processPaymentModalOpen, setProcessPaymentModalOpen] = useState(false);

    const [depositPaymentToProcess, setDepositPaymentToProcess] = useState<Payment | null>(null);
    const [securityDepositModalOpen, setSecurityDepositModalOpen] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [paymentServerError, setPaymentServerError] = useState<string | null>(null);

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
        advance?: { orNumber: string; amount: number; paymentId?: number };
    } | null>(null);

    // Auto-detect flash recorded payment to pop success dialog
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
                paymentDate: match.paymentDate || new Date().toISOString().split('T')[0],
                notes: match.description ?? undefined,
                orNumber: (match.orNumber || match.trackingNumber) ?? undefined,
                isSecurityDeposit: match.paymentTransactionType === 'security_deposit',
                isOfflineQueued: false,
            });
            setSuccessModalOpen(true);
        }
    }, [recordedPaymentId, payments, successModalOpen]);

    const isDepositRequiredForPayment = (item: Payment, currentList: Payment[] = payments) => {
        if (item.isPendingSecurityDeposit) {
            return false;
        }

        return currentList.some(
            (p) =>
                String(p.vendorId) === String(item.vendorId) &&
                p.isPendingSecurityDeposit,
        );
    };

    const handleRecordPayment = (payment: Payment, currentList: Payment[] = payments) => {
        if (payment.isPendingSecurityDeposit) {
            setDepositPaymentToProcess(payment);
            setSecurityDepositModalOpen(true);
        } else {
            if (isDepositRequiredForPayment(payment, currentList)) {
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
                entity_key: `rental:${currentPayment.id}`,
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
            onPaymentSuccess?.(optimisticPayment);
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
                    advance_or_number: data.advance_or_number,
                    notes: data.notes ?? '',
                    idempotency_key: data.idempotency_key,
                },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: (page) => {
                        const advanceAmount = data.advance_or_number
                            ? calculatePaymentBreakdown(currentPayment, data.amount)
                                  .months.filter((m) => m.isAdvance)
                                  .reduce((sum, m) => sum + m.amountAllocated, 0)
                            : 0;
                        const advancePaymentId = (
                            page.props.flash as
                                | { recordedAdvancePaymentId?: number }
                                | undefined
                        )?.recordedAdvancePaymentId;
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
                            advance:
                                advanceAmount > 0 && data.advance_or_number
                                    ? {
                                          orNumber: data.advance_or_number,
                                          amount: advanceAmount,
                                          paymentId: advancePaymentId,
                                      }
                                    : undefined,
                        });
                        toast.success(
                            `Official Receipt #${data.or_number || 'Issued'}${data.advance_or_number ? ` and Advance OR #${data.advance_or_number}` : ''} generated successfully for ${currentPayment.vendorName}.`,
                        );
                        setSuccessModalOpen(true);
                        onPaymentSuccess?.(currentPayment);
                    },
                    onError: (errors) => {
                        setIsSubmitting(false);
                        if (
                            (typeof navigator !== 'undefined' && !navigator.onLine) ||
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

    const handleSecurityDepositSuccess = (
        payment: Payment,
        amount: number,
        method: string,
        date: string,
        notes?: string,
        orNum?: string,
    ) => {
        setSecurityDepositModalOpen(false);
        setDepositPaymentToProcess(null);
        setSuccessPaymentData({
            payment,
            amountPaid: amount,
            paymentMethod: method,
            paymentDate: date,
            notes,
            orNumber: orNum,
            isSecurityDeposit: true,
            isOfflineQueued: false,
        });
        setSuccessModalOpen(true);
        onPaymentSuccess?.(payment);
    };

    return {
        paymentToProcess,
        setPaymentToProcess,
        processPaymentModalOpen,
        setProcessPaymentModalOpen,
        depositPaymentToProcess,
        setDepositPaymentToProcess,
        securityDepositModalOpen,
        setSecurityDepositModalOpen,
        isSubmitting,
        paymentServerError,
        setPaymentServerError,
        successModalOpen,
        setSuccessModalOpen,
        successPaymentData,
        setSuccessPaymentData,
        isDepositRequiredForPayment,
        handleRecordPayment,
        handleRecordPaymentSubmit,
        handleSecurityDepositSuccess,
    };
}
