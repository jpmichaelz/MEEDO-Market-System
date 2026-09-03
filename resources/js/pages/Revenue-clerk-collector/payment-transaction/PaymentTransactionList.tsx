import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle,
    Clock,
    Eye,
    PhilippinePeso,
    Plus,
    Receipt,
    Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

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
    loading?: boolean;
    hasPendingSecurityDeposit?: boolean;
    onScanNext?: () => void;
    autoOpenFirstOnLoad?: boolean;
    onPaymentRecorded?: () => void;
    openPaymentTrigger?: number;
}

export default function PaymentTransactionList({
    payments,
    loading = false,
    hasPendingSecurityDeposit = false,
    onScanNext,
    autoOpenFirstOnLoad = false,
    onPaymentRecorded,
    openPaymentTrigger = 0,
}: PaymentTransactionListProps) {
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
    } | null>(null);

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

    // Automatically launch payment process modal when autoOpenFirstOnLoad is true and payments finish loading
    useEffect(() => {
        if (
            !autoOpenFirstOnLoad ||
            loading ||
            payments.length === 0 ||
            hasAutoOpened
        ) {
            return;
        }

        // Find pending security deposit record first, or first unpaid/partial rental record
        const depositRecord = payments.find((p) => p.isPendingSecurityDeposit);
        const unpaidRecord = payments.find((p) => p.status !== 'completed');

        const target = depositRecord || unpaidRecord;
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
    }, [autoOpenFirstOnLoad, loading, payments, hasAutoOpened]);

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
    }, [openPaymentTrigger, payments]);

    // Reset auto-open flag if payments empty out
    useEffect(() => {
        if (payments.length === 0) {
            setHasAutoOpened(false);
        }
    }, [payments]);

    const handleRecordPayment = (payment: Payment) => {
        if (payment.isPendingSecurityDeposit) {
            setDepositPaymentToProcess(payment);
            setSecurityDepositModalOpen(true);
        } else {
            // Guard: If security deposit is pending for this vendor, require paying deposit first!
            if (isDepositRequiredForPayment(payment)) {
                return;
            }

            if (
                payment.balance !== undefined &&
                payment.balance <= 0 &&
                payment.status === 'completed'
            ) {
                toast.info(
                    `Rent for Stall ${payment.stallNumber} is already fully paid for this month with no outstanding balance.`,
                );
                return;
            }

            setPaymentServerError(null);
            setPaymentToProcess(payment);
            setProcessPaymentModalOpen(true);
        }
    };

    const handleRecordPaymentSubmit = (data: RecordPaymentData) => {
        if (!paymentToProcess) {
            return;
        }

        setIsSubmitting(true);

        const currentPayment = paymentToProcess;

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
                onSuccess: () => {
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
                    });
                    setSuccessModalOpen(true);
                    onPaymentRecorded?.();
                },
                onError: (errors) => {
                    // Server returned a validation/business-logic error — keep modal open
                    setPaymentServerError(
                        errors.amount ?? 'An error occurred. Please try again.',
                    );
                },
                onFinish: () => setIsSubmitting(false),
            },
        );
    };

    return (
        <>
            {/* Mobile Card View - Shows on small screens */}
            <div className="lg:hidden space-y-3">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-8 opacity-60">
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-3">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 dark:border-blue-400"></div>
                        </div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            Loading...
                        </p>
                    </div>
                ) : payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 opacity-60">
                        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-3">
                            <div className="text-gray-400 dark:text-gray-600 text-2xl">
                                💳
                            </div>
                        </div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            No payments found
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Try adjusting your search or filters.
                        </p>
                    </div>
                ) : (
                    payments.map((payment) => (
                        <div
                            key={payment.id}
                            className={`rounded-lg border p-4 shadow-sm hover:shadow-md transition-all duration-200 ${getPaymentStatusRowClasses(payment.status)}`}
                        >
                            {/* Header with vendor info */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                    <Avatar className="h-10 w-10 border border-gray-200 dark:border-gray-700">
                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-sm font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                            {payment.vendorName[0] || ''}
                                            {payment.vendorName.split(
                                                ' ',
                                            )[1]?.[0] || ''}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                                            {payment.vendorName}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {payment.vendorEmail}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span
                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                            payment.isPendingSecurityDeposit
                                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                                                : payment.status ===
                                                        'advance' ||
                                                    payment.isAdvance
                                                  ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300'
                                                  : payment.status ===
                                                      'completed'
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-400'
                                                    : payment.status ===
                                                        'partial'
                                                      ? 'bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-400'
                                                      : payment.status ===
                                                          'overdue'
                                                        ? 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-400'
                                                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-400'
                                        }`}
                                    >
                                        {payment.isPendingSecurityDeposit
                                            ? 'Deposit Due'
                                            : payment.status === 'advance' ||
                                                payment.isAdvance
                                              ? 'Paid in Advance'
                                              : payment.status === 'completed'
                                                ? 'Paid'
                                                : payment.status === 'partial'
                                                  ? 'Partial'
                                                  : payment.status === 'overdue'
                                                    ? 'Overdue'
                                                    : 'Pending'}
                                    </span>
                                    <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                        {payment.isPendingSecurityDeposit
                                            ? `${payment.daysRemaining !== undefined ? `${payment.daysRemaining} days left` : '5 days max'}`
                                            : payment.status === 'advance' ||
                                                payment.isAdvance
                                              ? `Until ${payment.advanceCoveredUntil || 'Next Cycle'}`
                                              : payment.status === 'completed'
                                                ? `Paid on ${formatFilipinoDate(payment.paymentDate)}`
                                                : payment.status === 'partial'
                                                  ? `₱${payment.balance?.toFixed(2)} left · Due ${formatFilipinoDate(payment.endDate)}`
                                                  : payment.status === 'overdue'
                                                    ? `Overdue since ${formatFilipinoDate(payment.endDate)}`
                                                    : `Due ${formatFilipinoDate(payment.endDate)}`}
                                    </span>
                                </div>
                            </div>

                            {/* Payment details */}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Stall
                                    </p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                        {payment.stallNumber || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Establishment
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                        {payment.establishment || 'Main Market'}
                                    </p>
                                </div>
                            </div>

                            {/* Amount and actions */}
                            <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-1.5">
                                        <PhilippinePeso className="h-4 w-4 text-gray-400" />
                                        <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                            {formatCurrency(
                                                payment.amount,
                                                'PHP',
                                            )}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                                        {payment.isPendingSecurityDeposit
                                            ? 'Deposit Amount'
                                            : payment.status === 'advance' ||
                                                payment.isAdvance ||
                                                (payment.status ===
                                                    'completed' &&
                                                    (!payment.balance ||
                                                        payment.balance <= 0))
                                              ? '₱0.00 Balance Due'
                                              : payment.status === 'partial'
                                                ? `₱${payment.balance?.toFixed(2)} Remaining`
                                                : 'Monthly Rate'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    {payment.isPendingSecurityDeposit ? (
                                        <Button
                                            size="sm"
                                            className="h-8 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs rounded-lg transition-colors cursor-pointer"
                                            onClick={() =>
                                                handleRecordPayment(payment)
                                            }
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
                                            className="h-8 px-2.5 text-xs font-semibold border-indigo-200 text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/60 cursor-pointer"
                                            onClick={() =>
                                                handleRecordPayment(payment)
                                            }
                                        >
                                            <Plus className="h-3.5 w-3.5 mr-1 text-indigo-600" />
                                            Pay Advance
                                        </Button>
                                    ) : (
                                        <Button
                                            size="sm"
                                            className="h-8 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs rounded-lg transition-colors cursor-pointer"
                                            onClick={() =>
                                                handleRecordPayment(payment)
                                            }
                                        >
                                            <Receipt className="h-3.5 w-3.5 mr-1" />
                                            {payment.status === 'partial'
                                                ? 'Pay Balance'
                                                : 'Record Payment'}
                                        </Button>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 px-3 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950 transition-colors"
                                        onClick={() =>
                                            setSelectedPayment(payment)
                                        }
                                    >
                                        <Eye className="h-4 w-4 mr-1" />
                                        View
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop Table View - Hidden on mobile */}
            <div className="hidden lg:block">
                <div className="rounded-b-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto max-h-150 overflow-y-auto">
                        <Table className="w-full min-w-150">
                            <TableHeader className="bg-gray-50 dark:bg-gray-900/50 sticky top-0 z-10">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="min-w-37 xs:min-w-[180px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                        <span className="hidden xs:inline">
                                            Vendor Name
                                        </span>
                                        <span className="xs:hidden">
                                            Vendor
                                        </span>
                                    </TableHead>
                                    <TableHead className="min-w-20 xs:min-w-[100px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                        Stall
                                    </TableHead>
                                    <TableHead className="min-w-30 xs:min-w-[150px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                        <span className="hidden sm:inline">
                                            Establishment
                                        </span>
                                        <span className="sm:hidden">
                                            Estab.
                                        </span>
                                    </TableHead>
                                    <TableHead className="min-w-25 xs:min-w-[120px] text-xs font-semibold text-gray-700 dark:text-gray-300 text-center py-1.5 md:py-2 px-2.5">
                                        Amount
                                    </TableHead>
                                    <TableHead className="min-w-20 xs:min-w-[100px] text-xs font-semibold text-gray-700 dark:text-gray-300 text-center py-1.5 md:py-2 px-2.5">
                                        Status
                                    </TableHead>
                                    <TableHead className="text-center pr-2 sm:pr-4 min-w-25 xs:min-w-[120px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                        <span className="hidden xs:inline">
                                            Actions
                                        </span>
                                        <span className="xs:hidden">Acts</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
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
                                            colSpan={6}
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
                                            key={payment.id}
                                            className={`group transition-colors duration-200 cursor-pointer ${getPaymentStatusRowClasses(payment.status)}`}
                                            onClick={() =>
                                                setSelectedPayment(payment)
                                            }
                                        >
                                            <TableCell className="py-1.5 md:py-2 px-2.5">
                                                <div className="flex items-center gap-2 sm:gap-3">
                                                    <Avatar className="h-6 w-6 sm:h-7 sm:w-7 border border-gray-200 dark:border-gray-700">
                                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] sm:text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                            {payment
                                                                .vendorName[0] ||
                                                                ''}
                                                            {payment.vendorName.split(
                                                                ' ',
                                                            )[1]?.[0] || ''}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-semibold text-xs sm:text-sm text-gray-900 dark:text-gray-100 truncate">
                                                        {payment.vendorName}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-1.5 md:py-2 px-2.5">
                                                <span className="text-xs sm:text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {payment.stallNumber}
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-1.5 md:py-2 px-2.5">
                                                <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate block max-w-25 xs:max-w-none">
                                                    {payment.establishment ||
                                                        '-'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-1.5 md:py-2 px-2.5 text-center">
                                                <div className="flex flex-col items-center justify-center">
                                                    <div className="flex items-center justify-center gap-1">
                                                        <PhilippinePeso className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-gray-400" />
                                                        <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-gray-100">
                                                            {formatCurrency(
                                                                payment.amount,
                                                                'PHP',
                                                            )}
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                                                        {payment.isPendingSecurityDeposit
                                                            ? 'Deposit Amount'
                                                            : payment.status ===
                                                                    'advance' ||
                                                                payment.isAdvance ||
                                                                (payment.status ===
                                                                    'completed' &&
                                                                    (!payment.balance ||
                                                                        payment.balance <=
                                                                            0))
                                                              ? '₱0.00 Balance Due'
                                                              : payment.status ===
                                                                  'partial'
                                                                ? `₱${payment.balance?.toFixed(2)} Left`
                                                                : 'Monthly Rate'}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-1.5 md:py-2 px-2.5 text-center">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-1 sm:gap-2">
                                                    {payment.isPendingSecurityDeposit ? (
                                                        <>
                                                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                                                            <div className="flex flex-col items-center sm:items-start">
                                                                <span className="text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400">
                                                                    Deposit Due
                                                                </span>
                                                                <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 font-semibold">
                                                                    {payment.daysRemaining !==
                                                                    undefined
                                                                        ? `${payment.daysRemaining} days left`
                                                                        : '5 days max'}
                                                                </span>
                                                            </div>
                                                        </>
                                                    ) : payment.status ===
                                                          'advance' ||
                                                      payment.isAdvance ? (
                                                        <>
                                                            <Sparkles className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                                                            <div className="flex flex-col items-center sm:items-start">
                                                                <span className="text-xs sm:text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                                                    Paid in
                                                                    Advance
                                                                </span>
                                                                <span className="text-[10px] text-indigo-700/80 dark:text-indigo-300/80 font-semibold">
                                                                    Until{' '}
                                                                    {payment.advanceCoveredUntil ||
                                                                        'Next Cycle'}
                                                                </span>
                                                            </div>
                                                        </>
                                                    ) : payment.status ===
                                                      'completed' ? (
                                                        <>
                                                            <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                                            <div className="flex flex-col items-center sm:items-start">
                                                                <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                                                    Paid
                                                                </span>
                                                                <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                                                    {formatFilipinoDate(
                                                                        payment.paymentDate,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </>
                                                    ) : payment.status ===
                                                      'partial' ? (
                                                        <>
                                                            <Clock className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                                                            <div className="flex flex-col items-center sm:items-start">
                                                                <span className="text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400">
                                                                    Partial (₱
                                                                    {payment.balance?.toFixed(
                                                                        2,
                                                                    )}{' '}
                                                                    Left)
                                                                </span>
                                                                <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                                                    Due{' '}
                                                                    {formatFilipinoDate(
                                                                        payment.endDate,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </>
                                                    ) : payment.status ===
                                                      'overdue' ? (
                                                        <>
                                                            <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                                                            <div className="flex flex-col items-center sm:items-start">
                                                                <span className="text-xs sm:text-sm font-bold text-red-600 dark:text-red-400">
                                                                    Overdue
                                                                </span>
                                                                <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                                                    Since{' '}
                                                                    {formatFilipinoDate(
                                                                        payment.endDate,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                                            <div className="flex flex-col items-center sm:items-start">
                                                                <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                    Pending
                                                                </span>
                                                                <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                                                    Due{' '}
                                                                    {formatFilipinoDate(
                                                                        payment.endDate,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell
                                                className="py-1.5 md:py-2 px-2.5 text-center pr-2 sm:pr-4"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                                                    {/* Record Payment / Deposit Button */}
                                                    {payment.isPendingSecurityDeposit ? (
                                                        <Button
                                                            size="sm"
                                                            className="h-7 sm:h-8 px-2.5 sm:px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs rounded-lg transition-colors cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleRecordPayment(
                                                                    payment,
                                                                );
                                                            }}
                                                        >
                                                            <Receipt className="h-3.5 w-3.5 mr-1" />
                                                            Record Deposit
                                                        </Button>
                                                    ) : payment.status ===
                                                          'completed' ||
                                                      payment.status ===
                                                          'advance' ||
                                                      payment.isAdvance ? (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-7 sm:h-8 px-2.5 sm:px-3 text-xs font-semibold border-indigo-200 text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 hover:text-indigo-800 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-900/60 rounded-lg transition-colors cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleRecordPayment(
                                                                    payment,
                                                                );
                                                            }}
                                                        >
                                                            <Plus className="h-3.5 w-3.5 mr-1 text-indigo-600" />
                                                            Pay Advance
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            size="sm"
                                                            className="h-7 sm:h-8 px-2.5 sm:px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs rounded-lg transition-colors cursor-pointer"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleRecordPayment(
                                                                    payment,
                                                                );
                                                            }}
                                                        >
                                                            <Receipt className="h-3.5 w-3.5 mr-1" />
                                                            {payment.status ===
                                                            'partial'
                                                                ? 'Pay Balance'
                                                                : 'Record Payment'}
                                                        </Button>
                                                    )}

                                                    {/* View Details Button - Boxed Style */}
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-7 sm:h-8 px-2.5 sm:px-3 text-xs font-medium border-slate-200 text-slate-700 bg-slate-50/80 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedPayment(
                                                                payment,
                                                            );
                                                        }}
                                                    >
                                                        <Eye className="h-3.5 w-3.5 mr-1 shrink-0 text-slate-500 dark:text-slate-400" />
                                                        <span>View</span>
                                                    </Button>
                                                </div>
                                            </TableCell>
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
                    setDepositPaymentToProcess(null);
                    setSuccessPaymentData({
                        payment,
                        amountPaid: amount,
                        paymentMethod: method,
                        paymentDate: date,
                        notes,
                        orNumber,
                        isSecurityDeposit: true,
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
                    onScanNext={onScanNext}
                />
            )}
        </>
    );
}
