import { CreditCard, DollarSign, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Payment } from './payment_types';

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    if (!label) return <div />; // placeholder for empty cells

    return (
        <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-[11.5px] font-medium text-slate-800 dark:text-slate-200 leading-tight truncate">
                {value || '—'}
            </div>
        </div>
    );
}

interface ProcessPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: ProcessPaymentData) => void;
    payment: Payment | null;
    loading?: boolean;
}

interface ProcessPaymentData {
    paymentId: number;
    amount: string;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    paymentDate: string;
    notes?: string;
}

export default function ProcessPaymentModal({
    isOpen,
    onClose,
    onSubmit,
    payment,
    loading = false,
}: ProcessPaymentModalProps) {
    const [formData, setFormData] = useState<ProcessPaymentData>({
        paymentId: 0,
        amount: '0',
        paymentMethod: 'cash',
        paymentDate: new Date().toISOString().split('T')[0],
        notes: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (payment) {
            setFormData({
                paymentId: payment.id,
                amount: (payment.balance || payment.amount).toString(),
                paymentMethod: 'cash',
                paymentDate: new Date().toISOString().split('T')[0],
                notes: `Payment for ${payment.vendorName} - ${payment.stallNumber}`,
            });
        }
    }, [payment]);

    const handleInputChange = (
        field: keyof ProcessPaymentData,
        value: string,
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.amount || parseFloat(formData.amount) <= 0)
            newErrors.amount = 'Valid amount is required';
        if (!formData.paymentDate)
            newErrors.paymentDate = 'Payment date is required';
        if (!formData.paymentMethod)
            newErrors.paymentMethod = 'Payment method is required';

        // Validate amount doesn't exceed balance for partial payments
        if (payment && payment.balance && payment.balance > 0) {
            const amount = parseFloat(formData.amount);
            if (amount > payment.balance) {
                newErrors.amount = `Amount cannot exceed balance of ₱${payment.balance.toLocaleString()}`;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
        }
    };

    const handleClose = () => {
        setFormData({
            paymentId: 0,
            amount: '',
            paymentMethod: 'cash',
            paymentDate: new Date().toISOString().split('T')[0],
            notes: '',
        });
        setErrors({});
        onClose();
    };

    if (!isOpen || !payment) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-h-[90vh] overflow-y-auto w-full p-4 mx-auto max-w-[calc(100vw-2rem)] sm:max-w-lg lg:max-w-2xl">
                <DialogHeader className="bg-emerald-50 dark:bg-gray-800 -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 px-4 sm:px-6 pt-4 sm:pt-6 pb-4">
                    <div className="flex items-center gap-2 sm:gap-3 pb-2">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg">
                            <CreditCard className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-base sm:text-lg font-semibold">
                                Process Payment
                            </DialogTitle>
                            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                Record payment for {payment.vendorName}
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                        {/* Left Column - Payment Info */}
                        <div className="space-y-4">
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                    Payment Details
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-sm">
                                    <DetailRow
                                        label="Vendor"
                                        value={payment.vendorName}
                                        icon={<User className="w-3 h-3" />}
                                    />
                                    <DetailRow
                                        label="Stall"
                                        value={payment.stallNumber || 'N/A'}
                                        icon={
                                            <CreditCard className="w-3 h-3" />
                                        }
                                    />
                                    <DetailRow
                                        label="Amount Due"
                                        value={`₱${payment.amount.toLocaleString()}`}
                                        icon={
                                            <DollarSign className="w-3 h-3" />
                                        }
                                    />
                                    {payment.balance && payment.balance > 0 && (
                                        <DetailRow
                                            label="Balance"
                                            value={`₱${payment.balance.toLocaleString()}`}
                                            icon={
                                                <DollarSign className="w-3 h-3" />
                                            }
                                        />
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Payment Amount (₱)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.amount}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'amount',
                                            e.target.value,
                                        )
                                    }
                                    className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                                        errors.amount
                                            ? 'border-red-500'
                                            : 'border-gray-300 dark:border-gray-600'
                                    }`}
                                    placeholder="0.00"
                                    max={
                                        payment.balance && payment.balance > 0
                                            ? payment.balance
                                            : payment.amount
                                    }
                                />
                                {errors.amount && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Right Column - Payment Controls */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Payment Date
                                </label>
                                <input
                                    type="date"
                                    value={formData.paymentDate}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'paymentDate',
                                            e.target.value,
                                        )
                                    }
                                    className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                                        errors.paymentDate
                                            ? 'border-red-500'
                                            : 'border-gray-300 dark:border-gray-600'
                                    }`}
                                />
                                {errors.paymentDate && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.paymentDate}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Payment Method
                                </label>
                                <select
                                    value={formData.paymentMethod}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'paymentMethod',
                                            e.target.value,
                                        )
                                    }
                                    className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                                        errors.paymentMethod
                                            ? 'border-red-500'
                                            : 'border-gray-300 dark:border-gray-600'
                                    }`}
                                >
                                    <option value="">Select method</option>
                                    <option value="cash">Cash</option>
                                    <option value="gcash">GCash</option>
                                    <option value="bank_transfer">
                                        Bank Transfer
                                    </option>
                                    <option value="check">Check</option>
                                </select>
                                {errors.paymentMethod && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.paymentMethod}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Notes (Optional)
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'notes',
                                            e.target.value,
                                        )
                                    }
                                    rows={3}
                                    className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent border-gray-300 dark:border-gray-600"
                                    placeholder="Add notes..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-4 border-t border-gray-200 dark:border-gray-600">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-emerald-600 hover:bg-emerald-700 w-full sm:w-auto"
                        >
                            {loading ? 'Processing...' : 'Process Payment'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
