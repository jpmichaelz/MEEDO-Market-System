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

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Payment } from './payment_types';
import { formatCurrency, getPaymentStatusDisplay } from './utils';

interface ViewModalProps {
    selectedPayment: Payment | null;
    setSelectedPayment: (payment: Payment | null) => void;
}

export default function ViewModal({
    selectedPayment,
    setSelectedPayment,
}: ViewModalProps) {
    return (
        <>
            {/* Payment Details Dialog */}
            <Dialog
                open={!!selectedPayment}
                onOpenChange={(open) => !open && setSelectedPayment(null)}
            >
                <DialogContent className="!w-[60vw] !max-w-[1200px] !h-[95vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                    <DialogHeader className="px-4 py-2.5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 bg-blue-500 rounded-md flex items-center justify-center shadow-sm">
                                <PhilippinePeso
                                    size={14}
                                    className="text-white"
                                />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-bold text-slate-800 dark:text-white leading-tight">
                                    Payment Details
                                </DialogTitle>
                                <div className="flex items-center gap-2.5 text-[10px] text-slate-500 mt-0.5">
                                    <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                        #{selectedPayment?.id}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FileText size={10} /> Rental Payment
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                            <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-full px-2.5 py-1">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                            </div>
                            <span className="font-medium">
                                Payment Overview
                            </span>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3">
                        <div className="h-full flex flex-col overflow-y-auto">
                            {/* Payment Details Grid */}
                            <div className="grid grid-cols-3 gap-3 text-sm">
                                {/* Vendor Name */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <User className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Vendor Name
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {
                                                selectedPayment?.rental?.vendor
                                                    ?.first_name
                                            }{' '}
                                            {
                                                selectedPayment?.rental?.vendor
                                                    ?.last_name
                                            }
                                        </p>
                                    </div>
                                </div>

                                {/* Reference Number */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <FileText className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Reference Number
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            #{selectedPayment?.id}
                                        </p>
                                    </div>
                                </div>

                                {/* Amount */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50">
                                    <PhilippinePeso className="w-4 h-4 text-green-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Amount
                                        </p>
                                        <p className="font-semibold text-gray-800 text-base mt-1">
                                            {selectedPayment?.amount
                                                ? formatCurrency(
                                                      selectedPayment.amount,
                                                      'PHP',
                                                  )
                                                : '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Type */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                    <PhilippinePeso className="w-4 h-4 text-purple-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Payment Type
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            Rental Payment
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <PhilippinePeso className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Payment Method
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1 capitalize">
                                            {selectedPayment?.payment_method ||
                                                '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50">
                                    {selectedPayment?.rental?.payment_status ===
                                    'completed' ? (
                                        <CheckCircle className="w-4 h-4 text-green-600 mt-1" />
                                    ) : selectedPayment?.rental
                                          ?.payment_status === 'pending' ? (
                                        <Clock className="w-4 h-4 text-amber-600 mt-1" />
                                    ) : (
                                        <AlertTriangle className="w-4 h-4 text-red-600 mt-1" />
                                    )}
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Payment Status
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {selectedPayment &&
                                                getPaymentStatusDisplay(
                                                    selectedPayment.rental
                                                        .payment_status,
                                                )}
                                        </p>
                                    </div>
                                </div>

                                {/* Contact */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <Phone className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Contact Number
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {selectedPayment?.rental?.vendor
                                                ?.contact_number || '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <Mail className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Email Address
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {selectedPayment?.rental?.vendor
                                                ?.email || '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Created Date */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                    <Calendar className="w-4 h-4 text-purple-600 mt-1" />
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                                            Created Date
                                        </p>
                                        <p className="font-semibold text-gray-800 text-sm mt-1">
                                            {selectedPayment?.created_at
                                                ? new Date(
                                                      selectedPayment.created_at,
                                                  ).toLocaleDateString(
                                                      'en-US',
                                                      {
                                                          year: 'numeric',
                                                          month: 'short',
                                                          day: 'numeric',
                                                      },
                                                  )
                                                : selectedPayment?.payment_date
                                                  ? new Date(
                                                        selectedPayment.payment_date,
                                                    ).toLocaleDateString(
                                                        'en-US',
                                                        {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric',
                                                        },
                                                    )
                                                  : selectedPayment?.rental
                                                          ?.start_date
                                                    ? new Date(
                                                          selectedPayment.rental
                                                              .start_date,
                                                      ).toLocaleDateString(
                                                          'en-US',
                                                          {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          },
                                                      )
                                                    : 'No date available'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment History Section */}
                            <div className="mt-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <Calendar className="w-4 h-4 text-blue-600" />
                                    <h3 className="text-sm font-semibold text-gray-800">
                                        Payment History
                                    </h3>
                                </div>

                                <div className="space-y-2">
                                    {/* Sample payment history - replace with actual data */}
                                    {[
                                        {
                                            date: '2026-03-21',
                                            amount: 2500,
                                            status: 'paid',
                                            type: 'Rental',
                                            subPayments: [
                                                {
                                                    date: '2026-03-18',
                                                    amount: 1500,
                                                    status: 'partial',
                                                },
                                                {
                                                    date: '2026-03-15',
                                                    amount: 1000,
                                                    status: 'partial',
                                                },
                                            ],
                                        },
                                        {
                                            date: '2026-02-15',
                                            amount: 2500,
                                            status: 'paid',
                                            type: 'Rental',
                                            subPayments: [
                                                {
                                                    date: '2026-02-10',
                                                    amount: 1200,
                                                    status: 'partial',
                                                },
                                                {
                                                    date: '2026-02-05',
                                                    amount: 1300,
                                                    status: 'partial',
                                                },
                                            ],
                                        },
                                        {
                                            date: '2026-01-15',
                                            amount: 2500,
                                            status: 'overdue',
                                            type: 'Rental',
                                            subPayments: [
                                                {
                                                    date: '2026-01-10',
                                                    amount: 800,
                                                    status: 'partial',
                                                },
                                            ],
                                        },
                                        {
                                            date: '2025-11-15',
                                            amount: 2500,
                                            status: 'paid',
                                            type: 'Rental',
                                            subPayments: [
                                                {
                                                    date: '2025-11-10',
                                                    amount: 1500,
                                                    status: 'partial',
                                                },
                                            ],
                                        },
                                        {
                                            date: '2025-10-15',
                                            amount: 2500,
                                            status: 'paid',
                                            type: 'Rental',
                                            subPayments: [
                                                {
                                                    date: '2025-10-10',
                                                    amount: 1000,
                                                    status: 'partial',
                                                },
                                            ],
                                        },
                                    ].map((payment, index) => (
                                        <div key={index} className="space-y-1">
                                            {/* Main Payment */}
                                            <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-800">
                                                            {new Date(
                                                                payment.date,
                                                            ).toLocaleDateString(
                                                                'en-US',
                                                                {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                },
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500">
                                                            {payment.type}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <div className="text-right">
                                                        <p className="text-xs font-semibold text-gray-800">
                                                            {formatCurrency(
                                                                payment.amount,
                                                                'PHP',
                                                            )}
                                                        </p>
                                                    </div>

                                                    <div
                                                        className={`px-2 py-1 rounded-full text-[10px] font-medium ${
                                                            payment.status ===
                                                            'paid'
                                                                ? 'bg-green-100 text-green-700'
                                                                : payment.status ===
                                                                    'partial'
                                                                  ? 'bg-amber-100 text-amber-700'
                                                                  : 'bg-red-100 text-red-700'
                                                        }`}
                                                    >
                                                        {payment.status ===
                                                        'paid'
                                                            ? 'Paid'
                                                            : payment.status ===
                                                                'partial'
                                                              ? 'Partial Pay'
                                                              : 'Overdue'}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Sub-payments */}
                                            {payment.subPayments &&
                                                payment.subPayments.length >
                                                    0 && (
                                                    <div className="ml-6 space-y-1">
                                                        {payment.subPayments.map(
                                                            (
                                                                subPayment,
                                                                subIndex,
                                                            ) => (
                                                                <div
                                                                    key={
                                                                        subIndex
                                                                    }
                                                                    className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100"
                                                                >
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                                                        <div>
                                                                            <p className="text-[10px] font-medium text-gray-600">
                                                                                {new Date(
                                                                                    subPayment.date,
                                                                                ).toLocaleDateString(
                                                                                    'en-US',
                                                                                    {
                                                                                        month: 'short',
                                                                                        day: 'numeric',
                                                                                    },
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center gap-2">
                                                                        <div className="text-right">
                                                                            <p className="text-[10px] font-semibold text-gray-600">
                                                                                {formatCurrency(
                                                                                    subPayment.amount,
                                                                                    'PHP',
                                                                                )}
                                                                            </p>
                                                                        </div>

                                                                        <div
                                                                            className={`px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-amber-100 text-amber-700`}
                                                                        >
                                                                            Partial
                                                                            Pay
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Description - Full Width */}
                            <div className="mt-4 flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
                                <FileText className="w-5 h-5 text-amber-600 mt-1" />
                                <div className="flex-1">
                                    <p className="text-[9px] text-gray-500 uppercase tracking-wide mb-2">
                                        Payment Description
                                    </p>
                                    <p className="text-[10px] text-gray-800">
                                        {selectedPayment?.rental?.notes ||
                                            'No description available'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="px-4 py-2.5 bg-gradient-to-r from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-t border-slate-200 dark:border-slate-700 flex-shrink-0 flex justify-end">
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
