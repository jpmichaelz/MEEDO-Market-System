import {
    AlertTriangle,
    Calendar,
    CheckCircle,
    Clock,
    FileText,
    Mail,
    PhilippinePeso,
    Phone,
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
import PaymentsHistoryFilters from './PaymentsHistoryFilters';
import type { Payment, PaymentFilters } from './payment_types';
import {
    filterAndSortPayments,
    formatCurrency,
    formatDate,
    getPaymentStatusDisplay,
    getStatusBadge,
    getStatusTheme,
} from './utils';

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

export default function PaymentHistoryModal({
    selectedPayment,
    setSelectedPayment,
    allPayments,
}: ViewModalProps) {
    const [modalFilters, setModalFilters] =
        useState<PaymentFilters>(defaultModalFilters);

    useEffect(() => {
        if (selectedPayment) {
            setModalFilters(defaultModalFilters);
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

    // Change the color of the modal background based on the payment status
    const theme = useMemo(
        () => getStatusTheme(selectedPayment?.status ?? ''),
        [selectedPayment?.status],
    );

    return (
        <>
            <Dialog
                open={!!selectedPayment}
                onOpenChange={(open) => !open && setSelectedPayment(null)}
            >
                <DialogContent className="!w-[95vw] sm:!w-[90vw] lg:!w-[60vw] !max-w-[1200px] !h-[95vh] sm:!h-[92vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col gap-0">
                    <DialogHeader
                        className={`px-3 sm:px-4 py-2.5 bg-gradient-to-r ${theme.headerGradient} border-b ${theme.borderColor} flex-shrink-0 flex flex-row items-center justify-between gap-2`}
                    >
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                            <div
                                className={`h-8 w-8 shrink-0 bg-gradient-to-br ${theme.iconGradient} rounded-md flex items-center justify-center shadow-sm`}
                            >
                                <PhilippinePeso
                                    size={14}
                                    className="text-white"
                                />
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-base sm:text-lg font-bold text-slate-800 dark:text-white leading-tight truncate">
                                    Payment Details
                                </DialogTitle>
                                <div className="flex items-center gap-2 sm:gap-2.5 text-[10px] text-slate-500 mt-0.5">
                                    <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                        #{selectedPayment?.id}
                                    </span>
                                    <span className="hidden sm:flex items-center gap-1">
                                        <FileText size={10} /> Rental Payment
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                            <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-full px-2.5 py-1">
                                <div
                                    className={`w-2 h-2 rounded-full ${theme.dot}`}
                                />
                            </div>
                            <span className="font-medium whitespace-nowrap">
                                Payment Overview
                            </span>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3 sm:p-4">
                        <div className="h-full flex flex-col overflow-y-auto">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-sm">
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <User className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Vendor Name
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1 break-words">
                                            {selectedPayment?.vendorName}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <FileText className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Reference Number
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1 break-all">
                                            #{selectedPayment?.referenceNumber}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50">
                                    <PhilippinePeso className="w-4 h-4 text-green-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Amount
                                        </p>
                                        <p className="font-semibold text-gray-800 text-base mt-1">
                                            {selectedPayment?.amount
                                                ? formatCurrency(
                                                      selectedPayment.amount,
                                                  )
                                                : '—'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                    <PhilippinePeso className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Payment Type
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            Rental Payment
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <PhilippinePeso className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Payment Method
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1 capitalize">
                                            {selectedPayment?.paymentMethod ||
                                                '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Status card now uses theme.accentBg / theme.accentText so it changes with status */}
                                <div
                                    className={`flex items-start gap-3 p-3 rounded-lg ${theme.accentBg}`}
                                >
                                    {selectedPayment?.status === 'completed' ? (
                                        <CheckCircle
                                            className={`w-4 h-4 ${theme.accentText} mt-1 shrink-0`}
                                        />
                                    ) : selectedPayment?.status ===
                                      'Partial' ? (
                                        <Clock
                                            className={`w-4 h-4 ${theme.accentText} mt-1 shrink-0`}
                                        />
                                    ) : (
                                        <AlertTriangle
                                            className={`w-4 h-4 ${theme.accentText} mt-1 shrink-0`}
                                        />
                                    )}
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Payment Status
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {selectedPayment &&
                                                getPaymentStatusDisplay(
                                                    selectedPayment.status,
                                                )}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <Phone className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Contact Number
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1 break-words">
                                            {selectedPayment?.vendorId || '—'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <Mail className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Email Address
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1 break-all">
                                            {selectedPayment?.vendorEmail ||
                                                '—'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                    <Calendar className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Created Date
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {selectedPayment?.createdAt
                                                ? new Date(
                                                      selectedPayment.createdAt,
                                                  ).toLocaleDateString()
                                                : '—'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 sm:mt-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                                        <h3 className="text-sm font-semibold text-gray-800">
                                            Payment History
                                        </h3>
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {filteredVendorPayments.length} of{' '}
                                        {vendorPayments.length} records
                                    </span>
                                </div>

                                <PaymentsHistoryFilters
                                    variant="modal"
                                    filters={modalFilters}
                                    onFilterChange={updateModalFilter}
                                />

                                <div className="mt-3 space-y-2">
                                    {filteredVendorPayments.length === 0 ? (
                                        <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 py-8 text-center">
                                            <Clock className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                            <p className="text-sm text-gray-500">
                                                {vendorPayments.length === 0
                                                    ? 'No payment yet'
                                                    : 'No records match your filters'}
                                            </p>
                                        </div>
                                    ) : (
                                        filteredVendorPayments.map((payment) => (
                                            <div
                                                key={`${payment.referenceNumber}-${payment.id}`}
                                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-medium text-gray-800 truncate">
                                                            {formatDate(
                                                                payment.paymentDate,
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 truncate">
                                                            {payment.referenceNumber}
                                                            {payment.stallNumber
                                                                ? ` · Stall ${payment.stallNumber}`
                                                                : ''}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-5 sm:pl-0">
                                                    <p className="text-xs font-semibold text-gray-800">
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
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
                                <FileText className="w-5 h-5 text-amber-600 mt-1 shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-[9px] text-gray-500 uppercase tracking-wide mb-2">
                                        Payment Description
                                    </p>
                                    <p className="text-[10px] text-gray-800 break-words">
                                        {selectedPayment?.description ||
                                            'No description available'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        className={`px-3 sm:px-4 py-2.5 bg-gradient-to-r ${theme.headerGradient} border-t ${theme.borderColor} flex-shrink-0 flex justify-end`}
                    >
                        <Button
                            onClick={() => setSelectedPayment(null)}
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] px-3 py-1.5"
                        >
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}