import {
    CreditCard,
    DollarSign,
    Droplets,
    FileText,
    Home,
    User,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface PaymentTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PaymentData) => void;
    initialData?: Partial<PaymentData>;
}

interface PaymentData {
    vendorId: string;
    vendorName: string;
    paymentType: 'rental' | 'water_billing';
    referenceNumber: string;
    amount: string;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    paymentDate: string;
    description: string;
    rentalPeriod?: {
        startDate: string;
        endDate: string;
        stallNumber: string;
    };
    waterBillingDetails?: {
        billingPeriod: string;
        previousReading: string;
        currentReading: string;
        consumption: string;
    };
}

export default function PaymentTransactionModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
}: PaymentTransactionModalProps) {
    const [formData, setFormData] = useState<PaymentData>({
        vendorId: '',
        vendorName: '',
        paymentType: 'rental',
        referenceNumber: '',
        amount: '',
        paymentMethod: 'cash',
        paymentDate: new Date().toISOString().split('T')[0],
        description: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (initialData) {
            setFormData((prev) => ({ ...prev, ...initialData }));
        }
    }, [initialData]);

    const handleInputChange = (field: keyof PaymentData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const handleNestedInputChange = (
        parent: keyof PaymentData,
        field: string,
        value: string,
    ) => {
        setFormData((prev) => ({
            ...prev,
            [parent]: {
                ...(prev[parent] as any),
                [field]: value,
            },
        }));
    };

    const calculateWaterConsumption = () => {
        if (
            formData.paymentType === 'water_billing' &&
            formData.waterBillingDetails
        ) {
            const prev =
                parseFloat(formData.waterBillingDetails.previousReading) || 0;
            const curr =
                parseFloat(formData.waterBillingDetails.currentReading) || 0;
            const consumption = Math.max(0, curr - prev).toString();
            handleNestedInputChange(
                'waterBillingDetails',
                'consumption',
                consumption,
            );
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.vendorId.trim())
            newErrors.vendorId = 'Vendor ID is required';
        if (!formData.vendorName.trim())
            newErrors.vendorName = 'Vendor name is required';
        if (!formData.referenceNumber.trim())
            newErrors.referenceNumber = 'Reference number is required';
        if (!formData.amount || parseFloat(formData.amount) <= 0)
            newErrors.amount = 'Valid amount is required';

        if (formData.paymentType === 'rental') {
            if (!formData.rentalPeriod?.stallNumber)
                newErrors.stallNumber = 'Stall number is required';
            if (!formData.rentalPeriod?.startDate)
                newErrors.startDate = 'Start date is required';
            if (!formData.rentalPeriod?.endDate)
                newErrors.endDate = 'End date is required';
        }

        if (formData.paymentType === 'water_billing') {
            if (!formData.waterBillingDetails?.billingPeriod)
                newErrors.billingPeriod = 'Billing period is required';
            if (!formData.waterBillingDetails?.previousReading)
                newErrors.previousReading = 'Previous reading is required';
            if (!formData.waterBillingDetails?.currentReading)
                newErrors.currentReading = 'Current reading is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
            handleClose();
        }
    };

    const handleClose = () => {
        setFormData({
            vendorId: '',
            vendorName: '',
            paymentType: 'rental',
            referenceNumber: '',
            amount: '',
            paymentMethod: 'cash',
            paymentDate: new Date().toISOString().split('T')[0],
            description: '',
        });
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-2 sm:p-4">
                {/* Backdrop */}
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
                    onClick={handleClose}
                />

                {/* Modal */}
                <div className="relative w-full max-w-2xl bg-white dark:bg-[#161B26] rounded-xl shadow-2xl transform transition-all">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                            Process Payment Transaction
                        </h2>
                        <button
                            onClick={handleClose}
                            className="p-1 sm:p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                            <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500 dark:text-gray-400" />
                        </button>
                    </div>

                    {/* Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="p-4 sm:p-6 space-y-4 sm:space-y-6"
                    >
                        {/* Vendor Information */}
                        <div className="space-y-3 sm:space-y-4">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <User className="w-4 h-4" />
                                Vendor Information
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div>
                                    <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Vendor ID
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.vendorId}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'vendorId',
                                                e.target.value,
                                            )
                                        }
                                        className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                            errors.vendorId
                                                ? 'border-red-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                        }`}
                                        placeholder="e.g., VENDOR-001"
                                    />
                                    {errors.vendorId && (
                                        <p className="text-xs text-red-500 mt-1">
                                            {errors.vendorId}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Vendor Name
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.vendorName}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'vendorName',
                                                e.target.value,
                                            )
                                        }
                                        className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                            errors.vendorName
                                                ? 'border-red-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                        }`}
                                        placeholder="e.g., Juan Dela Cruz"
                                    />
                                    {errors.vendorName && (
                                        <p className="text-xs text-red-500 mt-1">
                                            {errors.vendorName}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Payment Type */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Payment Type
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <label
                                    className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                                        formData.paymentType === 'rental'
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                            : 'border-gray-300 dark:border-gray-600'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="paymentType"
                                        value="rental"
                                        checked={
                                            formData.paymentType === 'rental'
                                        }
                                        onChange={(e) =>
                                            handleInputChange(
                                                'paymentType',
                                                e.target.value as
                                                    | 'rental'
                                                    | 'water_billing',
                                            )
                                        }
                                        className="sr-only"
                                    />
                                    <div className="flex items-center space-x-3">
                                        <Home className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <div>
                                            <div className="text-sm font-medium">
                                                Rental Payment
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                Stall rental fees
                                            </div>
                                        </div>
                                    </div>
                                </label>
                                <label
                                    className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                                        formData.paymentType === 'water_billing'
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                            : 'border-gray-300 dark:border-gray-600'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="paymentType"
                                        value="water_billing"
                                        checked={
                                            formData.paymentType ===
                                            'water_billing'
                                        }
                                        onChange={(e) =>
                                            handleInputChange(
                                                'paymentType',
                                                e.target.value as
                                                    | 'rental'
                                                    | 'water_billing',
                                            )
                                        }
                                        className="sr-only"
                                    />
                                    <div className="flex items-center space-x-3">
                                        <Droplets className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <div>
                                            <div className="text-sm font-medium">
                                                Water Billing
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                Water utility payments
                                            </div>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Conditional Details */}
                        {formData.paymentType === 'rental' && (
                            <div className="space-y-3 p-3 sm:p-4 bg-gray-50 dark:bg-[#0F111A] rounded-lg">
                                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                    Rental Details
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Stall Number
                                        </label>
                                        <input
                                            type="text"
                                            value={
                                                formData.rentalPeriod
                                                    ?.stallNumber || ''
                                            }
                                            onChange={(e) =>
                                                handleNestedInputChange(
                                                    'rentalPeriod',
                                                    'stallNumber',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#161B26] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.stallNumber
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="A-12"
                                        />
                                        {errors.stallNumber && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors.stallNumber}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={
                                                formData.rentalPeriod
                                                    ?.startDate || ''
                                            }
                                            onChange={(e) =>
                                                handleNestedInputChange(
                                                    'rentalPeriod',
                                                    'startDate',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#161B26] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.startDate
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {errors.startDate && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors.startDate}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            End Date
                                        </label>
                                        <input
                                            type="date"
                                            value={
                                                formData.rentalPeriod
                                                    ?.endDate || ''
                                            }
                                            onChange={(e) =>
                                                handleNestedInputChange(
                                                    'rentalPeriod',
                                                    'endDate',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#161B26] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.endDate
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {errors.endDate && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors.endDate}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {formData.paymentType === 'water_billing' && (
                            <div className="space-y-3 p-3 sm:p-4 bg-gray-50 dark:bg-[#0F111A] rounded-lg">
                                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                    Water Billing Details
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Billing Period
                                        </label>
                                        <input
                                            type="month"
                                            value={
                                                formData.waterBillingDetails
                                                    ?.billingPeriod || ''
                                            }
                                            onChange={(e) =>
                                                handleNestedInputChange(
                                                    'waterBillingDetails',
                                                    'billingPeriod',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#161B26] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.billingPeriod
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                        />
                                        {errors.billingPeriod && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors.billingPeriod}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Previous Reading (m³)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={
                                                formData.waterBillingDetails
                                                    ?.previousReading || ''
                                            }
                                            onChange={(e) => {
                                                handleNestedInputChange(
                                                    'waterBillingDetails',
                                                    'previousReading',
                                                    e.target.value,
                                                );
                                                setTimeout(
                                                    calculateWaterConsumption,
                                                    100,
                                                );
                                            }}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#161B26] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.previousReading
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="0.00"
                                        />
                                        {errors.previousReading && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors.previousReading}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Current Reading (m³)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={
                                                formData.waterBillingDetails
                                                    ?.currentReading || ''
                                            }
                                            onChange={(e) => {
                                                handleNestedInputChange(
                                                    'waterBillingDetails',
                                                    'currentReading',
                                                    e.target.value,
                                                );
                                                setTimeout(
                                                    calculateWaterConsumption,
                                                    100,
                                                );
                                            }}
                                            className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#161B26] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                                errors.currentReading
                                                    ? 'border-red-500'
                                                    : 'border-gray-300 dark:border-gray-600'
                                            }`}
                                            placeholder="0.00"
                                        />
                                        {errors.currentReading && (
                                            <p className="text-xs text-red-500 mt-1">
                                                {errors.currentReading}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Consumption (m³)
                                        </label>
                                        <input
                                            type="text"
                                            value={
                                                formData.waterBillingDetails
                                                    ?.consumption || ''
                                            }
                                            readOnly
                                            className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                                            placeholder="Auto-calculated"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Payment Details */}
                        <div className="space-y-3 sm:space-y-4">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <DollarSign className="w-4 h-4" />
                                Payment Details
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div>
                                    <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Reference Number
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.referenceNumber}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'referenceNumber',
                                                e.target.value,
                                            )
                                        }
                                        className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                            errors.referenceNumber
                                                ? 'border-red-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                        }`}
                                        placeholder="PAY-2024-001"
                                    />
                                    {errors.referenceNumber && (
                                        <p className="text-xs text-red-500 mt-1">
                                            {errors.referenceNumber}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Amount (₱)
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
                                        className={`w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                            errors.amount
                                                ? 'border-red-500'
                                                : 'border-gray-300 dark:border-gray-600'
                                        }`}
                                        placeholder="0.00"
                                    />
                                    {errors.amount && (
                                        <p className="text-xs text-red-500 mt-1">
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div>
                                    <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Payment Method
                                    </label>
                                    <select
                                        value={formData.paymentMethod}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'paymentMethod',
                                                e.target.value as any,
                                            )
                                        }
                                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="gcash">GCash</option>
                                        <option value="bank_transfer">
                                            Bank Transfer
                                        </option>
                                        <option value="check">Check</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                                        className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Description/Notes
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    rows={3}
                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-[#0F111A] text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Additional notes about this payment..."
                                />
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="w-full sm:w-auto px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="w-full sm:w-auto px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                            >
                                <CreditCard className="w-4 h-4" />
                                Process Payment
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
