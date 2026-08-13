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
}

export default function ProcessSecurityDepositModal({
    isOpen,
    onClose,
    payment,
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
                    onClose();
                },
                onFinish: () => setIsSubmitting(false),
            },
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-xl w-[calc(100vw-1rem)] sm:w-[95vw] max-h-[94vh] overflow-hidden bg-slate-900 text-slate-100 p-0 gap-0 border border-slate-800 rounded-2xl flex flex-col shadow-2xl">
                {/* Header Banner */}
                <DialogHeader className="relative overflow-hidden shrink-0 px-6 py-4 border-b border-emerald-500/30 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-white/15 backdrop-blur-md border border-white/20 rounded-xl shadow-xs">
                            <CreditCard className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-bold text-white">
                                Record Security Deposit Payment
                            </DialogTitle>
                            <p className="text-xs text-emerald-100 mt-0.5">
                                Mandatory first payment required to activate
                                stall tenancy and set stall to Occupied
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="p-6 space-y-5 overflow-y-auto max-h-[75vh]"
                >
                    {/* Info Card */}
                    <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 grid grid-cols-2 gap-4">
                        <div>
                            <span className="text-xs text-slate-400 font-medium">
                                Vendor
                            </span>
                            <p className="text-sm font-bold text-white mt-0.5">
                                {payment.vendorName}
                            </p>
                            <p className="text-xs text-slate-400">
                                {payment.vendorContact}
                            </p>
                        </div>
                        <div>
                            <span className="text-xs text-slate-400 font-medium">
                                Stall & Establishment
                            </span>
                            <p className="text-sm font-bold text-white mt-0.5">
                                Stall #{payment.stallNumber}
                            </p>
                            <p className="text-xs text-slate-400">
                                {payment.establishment}
                            </p>
                        </div>
                    </div>

                    {/* Deposit Amount Banner */}
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                        <div>
                            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                                Required Security Deposit (Fixed)
                            </span>
                            <p className="text-2xl font-extrabold text-white mt-0.5">
                                {formatCurrency(payment.amount)}
                            </p>
                            <p className="text-[11px] text-emerald-300/80 mt-0.5">
                                Equivalent to 1-month stall rental rate
                            </p>
                        </div>
                        {payment.daysRemaining !== undefined && (
                            <div className="text-right">
                                <span className="text-xs text-slate-400">
                                    Deposit Window
                                </span>
                                <p
                                    className={`text-xs font-bold mt-0.5 ${payment.daysRemaining <= 2 ? 'text-rose-400' : 'text-amber-400'}`}
                                >
                                    ⏳ {payment.daysRemaining} Day(s) Left
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Date Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-slate-300">
                                Occupancy Start Date{' '}
                                <span className="text-rose-400">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    value={occupancyStartDate}
                                    onChange={(e) =>
                                        setOccupancyStartDate(e.target.value)
                                    }
                                    required
                                    className="bg-slate-800 border-slate-700 text-white text-sm pl-9"
                                />
                                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            </div>
                            <p className="text-[11px] text-slate-400">
                                Actual date vendor occupies stall
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-slate-300">
                                Payment Date{' '}
                                <span className="text-rose-400">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    value={paymentDate}
                                    onChange={(e) =>
                                        setPaymentDate(e.target.value)
                                    }
                                    required
                                    className="bg-slate-800 border-slate-700 text-white text-sm pl-9"
                                />
                                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            </div>
                        </div>
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold text-slate-300">
                            Payment Method{' '}
                            <span className="text-rose-400">*</span>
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
                                                ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-md'
                                                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:border-slate-600'
                                        }`}
                                    >
                                        <Icon
                                            className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`}
                                        />
                                        <span>{method.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-300">
                            Notes / Official Receipt Reference (Optional)
                        </Label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Enter OR number or additional notes..."
                            className="w-full rounded-md p-2 bg-slate-800 border border-slate-700 text-white text-xs min-h-[60px] focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="border-slate-700 text-slate-300 hover:bg-slate-800"
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 shadow-lg shadow-emerald-600/30"
                        >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            {isSubmitting
                                ? 'Recording...'
                                : 'Confirm Security Deposit'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
