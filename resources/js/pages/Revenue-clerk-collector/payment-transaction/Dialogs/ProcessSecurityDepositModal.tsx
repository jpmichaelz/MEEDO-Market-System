import { router } from '@inertiajs/react';
import {
    Banknote,
    Building2,
    Calendar,
    CheckCircle2,
    CreditCard,
    QrCode,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Payment } from '../payment_types';
import { formatCurrency } from '../utils';

interface ProcessSecurityDepositModalProps {
    isOpen: boolean;
    onClose: () => void;
    payment: Payment | null;
    onSuccess?: (
        payment: Payment,
        amount: number,
        method: string,
        date: string,
        notes?: string,
    ) => void;
}

export default function ProcessSecurityDepositModal({
    isOpen,
    onClose,
    payment,
    onSuccess,
}: ProcessSecurityDepositModalProps) {
    const today = new Date().toISOString().split('T')[0];

    const [occupancyStartDate, setOccupancyStartDate] = useState(
        payment?.intendedStartDate || today,
    );
    const [paymentDate, setPaymentDate] = useState(today);
    const [paymentMethod, setPaymentMethod] = useState<
        'cash' | 'gcash' | 'bank_transfer' | 'check'
    >('cash');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen || !payment) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const currentPayment = payment;

        router.post(
            `/rcc/vendors/${payment.vendorId}/record-security-deposit`,
            {
                rental_id: payment.id,
                occupancy_start_date: occupancyStartDate,
                payment_date: paymentDate,
                payment_method: paymentMethod,
                notes: notes,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Security deposit recorded successfully!');
                    onClose();
                    if (onSuccess) {
                        onSuccess(
                            currentPayment,
                            currentPayment.amount,
                            paymentMethod,
                            paymentDate,
                            notes,
                        );
                    }
                },
                onError: (errors) => {
                    console.error('Security deposit submission error:', errors);
                    toast.error(
                        'Failed to record security deposit. Please check inputs.',
                    );
                },
                onFinish: () => setIsSubmitting(false),
            },
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-xl w-[calc(100vw-1rem)] sm:w-[95vw] max-h-[94vh] sm:max-h-[88vh] overflow-hidden mx-auto bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 border border-emerald-200 dark:border-emerald-900/40 rounded-t-2xl sm:rounded-2xl flex flex-col shadow-2xl [&>button]:text-white [&>button]:hover:bg-white/20">
                {/* Header Banner */}
                <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="p-2 sm:p-2.5 bg-white/15 backdrop-blur-md border border-white/20 rounded-xl shadow-xs shrink-0">
                            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="text-base sm:text-lg font-bold text-white truncate">
                                Record Security Deposit Payment
                            </DialogTitle>
                            <p className="text-[11px] sm:text-xs text-emerald-100 mt-0.5 truncate">
                                Required 1-month deposit to activate stall
                                tenancy
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto max-h-[75vh]"
                >
                    {/* Info Card */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-[#11141F] border border-gray-200 dark:border-gray-800 shadow-2xs grid grid-cols-2 gap-4">
                        <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                Vendor
                            </span>
                            <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                                {payment.vendorName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {payment.vendorContact}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                Stall & Establishment
                            </span>
                            <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                                Stall #{payment.stallNumber}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {payment.establishment}
                            </p>
                        </div>
                    </div>

                    {/* Deposit Amount Banner */}
                    <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/40 flex items-center justify-between">
                        <div>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                                Required Security Deposit (Fixed)
                            </span>
                            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-300 mt-0.5">
                                {formatCurrency(payment.amount)}
                            </p>
                            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
                                Equivalent to 1-month stall rental rate
                            </p>
                        </div>
                        {payment.daysRemaining !== undefined && (
                            <div className="text-right">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Deposit Window
                                </span>
                                <p
                                    className={`text-xs font-bold mt-0.5 ${payment.daysRemaining <= 2 ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}
                                >
                                    ⏳ {payment.daysRemaining} Day(s) Left
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Date Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Occupancy Start Date{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    value={occupancyStartDate}
                                    onChange={(e) =>
                                        setOccupancyStartDate(e.target.value)
                                    }
                                    required
                                    className="bg-white dark:bg-[#0B0D14] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm pl-9"
                                />
                                <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                            </div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                Actual date vendor occupies stall
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Payment Date{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    value={paymentDate}
                                    onChange={(e) =>
                                        setPaymentDate(e.target.value)
                                    }
                                    required
                                    className="bg-white dark:bg-[#0B0D14] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm pl-9"
                                />
                                <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                            </div>
                            {/* Payment Date Input */}
                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Payment Method{' '}
                            <span className="text-rose-500">*</span>
                        </Label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: 'cash', label: 'Cash', icon: Banknote },
                                { id: 'gcash', label: 'GCash', icon: QrCode },
                                {
                                    id: 'bank_transfer',
                                    label: 'Bank Transfer',
                                    icon: Building2,
                                },
                            ].map((method) => {
                                const Icon = method.icon;
                                const isSelected = paymentMethod === method.id;

                                return (
                                    <button
                                        key={method.id}
                                        type="button"
                                        onClick={() =>
                                            setPaymentMethod(method.id as any)
                                        }
                                        className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all ${
                                            isSelected
                                                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-500 text-emerald-900 dark:text-emerald-200 shadow-2xs ring-1 ring-emerald-500/30'
                                                : 'bg-white dark:bg-[#0B0D14] border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700'
                                        }`}
                                    >
                                        <Icon
                                            className={`w-4 h-4 ${isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`}
                                        />
                                        <span>{method.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Notes / Official Receipt Reference (Optional)
                        </Label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Enter OR number or additional notes..."
                            className="w-full rounded-lg p-2.5 bg-white dark:bg-[#0B0D14] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-xs min-h-[60px] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-200 dark:border-gray-800">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-semibold cursor-pointer"
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 text-xs shadow-xs cursor-pointer"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center gap-1.5">
                                    <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                                    Recording...
                                </span>
                            ) : (
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                    Confirm Security Deposit
                                </span>
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
