import {
    ArrowRight,
    Building2,
    CheckCircle2,
    Clock,
    CreditCard,
    FileText,
    Printer,
    QrCode,
    ShieldCheck,
    Store,
    User,
} from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Payment } from '../payment_types';
import { formatCurrency, formatFilipinoDate } from '../utils';

interface PaymentSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    payment: Payment | null;
    amountPaid: number;
    paymentMethod: string;
    paymentDate: string;
    notes?: string;
    isSecurityDeposit?: boolean;
    onScanNext?: () => void;
}

export default function PaymentSuccessModal({
    isOpen,
    onClose,
    payment,
    amountPaid,
    paymentMethod,
    paymentDate,
    notes,
    isSecurityDeposit = false,
    onScanNext,
}: PaymentSuccessModalProps) {
    if (!isOpen || !payment) return null;

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md w-[calc(100vw-2rem)] bg-white dark:bg-[#0E1017] p-0 overflow-hidden border border-emerald-200 dark:border-emerald-900/60 shadow-2xl rounded-2xl">
                {/* Header Badge & Animated Check */}
                <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-6 text-white text-center relative overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-emerald-400/20 rounded-full blur-xl pointer-events-none" />

                    <div className="mx-auto w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 flex items-center justify-center mb-3 shadow-lg transform rotate-2">
                        <CheckCircle2 className="w-10 h-10 text-emerald-200 animate-bounce" />
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black tracking-tight drop-shadow-xs">
                        Payment Recorded!
                    </h2>
                    <p className="text-xs text-emerald-100 font-medium mt-1">
                        {isSecurityDeposit
                            ? 'Security Deposit Settled Successfully'
                            : 'Official Payment Receipt Generated'}
                    </p>
                </div>

                <div className="p-5 space-y-4">
                    {/* Amount Highlight Box */}
                    <div className="text-center p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/40 space-y-0.5">
                        <span className="text-[11px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider">
                            Total Amount Paid
                        </span>
                        <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-300">
                            {formatCurrency(amountPaid)}
                        </div>
                        <span className="text-[11px] text-gray-500 dark:text-gray-400 block font-medium">
                            Paid via {paymentMethod.toUpperCase()} on {formatFilipinoDate(paymentDate)}
                        </span>
                    </div>

                    {/* Receipt Details Grid */}
                    <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#131622] p-3.5 space-y-2 text-xs">
                        <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                            <span className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-gray-400" />
                                Vendor Name
                            </span>
                            <span className="font-bold text-gray-900 dark:text-white">
                                {payment.vendorName}
                            </span>
                        </div>

                        <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                            <span className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                                <Store className="w-3.5 h-3.5 text-gray-400" />
                                Stall & Location
                            </span>
                            <span className="font-bold text-gray-900 dark:text-white">
                                Stall #{payment.stallNumber || 'N/A'} ({payment.establishment || 'Main Market'})
                            </span>
                        </div>

                        <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                            <span className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-gray-400" />
                                Reference ID
                            </span>
                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                {payment.referenceNumber}
                            </span>
                        </div>

                        {notes && (
                            <div className="pt-1 text-gray-600 dark:text-gray-400 italic">
                                <span className="font-semibold text-gray-700 dark:text-gray-300">Notes: </span>
                                "{notes}"
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handlePrint}
                            className="flex-1 text-xs font-semibold h-10 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Printer className="w-3.5 h-3.5 mr-1.5" />
                            Print Receipt
                        </Button>

                        {onScanNext ? (
                            <Button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onScanNext();
                                }}
                                className="flex-1 text-xs font-bold h-10 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                            >
                                <QrCode className="w-3.5 h-3.5 mr-1.5" />
                                Scan Next QR
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                onClick={onClose}
                                className="flex-1 text-xs font-bold h-10 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                            >
                                Done
                            </Button>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
