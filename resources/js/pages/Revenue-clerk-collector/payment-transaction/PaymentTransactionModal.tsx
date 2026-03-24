import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    CreditCard,
    DollarSign,
    Droplets,
    FileText,
    Home,
    User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import Select from 'react-select';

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

interface PaymentTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PaymentData) => void;
    initialData?: Partial<PaymentData>;
    isEdit?: boolean;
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

interface VendorOption {
    value: string;
    label: string;
    vendorId: string;
    vendorName: string;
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
    const [vendorOptions, setVendorOptions] = useState<VendorOption[]>([]);
    const [isLoadingVendors, setIsLoadingVendors] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData((prev) => ({ ...prev, ...initialData }));
        }
    }, [initialData]);

    // Search vendors function
    const searchVendors = async (inputValue: string) => {
        if (!inputValue || inputValue.length < 2) {
            setVendorOptions([]);
            return;
        }

        setIsLoadingVendors(true);
        try {
            const response = await fetch(
                `/market-supervisor/manage-vendors?search=${encodeURIComponent(inputValue)}&approval_status=approved`,
                {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        Accept: 'application/json',
                    },
                },
            );

            if (!response.ok) {
                throw new Error('Failed to fetch vendors');
            }

            const data = await response.json();

            const vendors = data.data.map(
                (vendor: {
                    user_id: number;
                    username: string;
                    email: string;
                    vendor?: {
                        first_name: string;
                        last_name: string;
                    };
                }) => ({
                    value: vendor.user_id.toString(),
                    label: `${vendor.vendor?.first_name || vendor.username} ${vendor.vendor?.last_name || ''} (${vendor.email})`,
                    vendorId: vendor.user_id.toString(),
                    vendorName: `${vendor.vendor?.first_name || vendor.username} ${vendor.vendor?.last_name || ''}`,
                }),
            );

            setVendorOptions(vendors);
        } catch (error) {
            console.error('Error searching vendors:', error);
            setVendorOptions([]);
        } finally {
            setIsLoadingVendors(false);
        }
    };

    // Handle vendor selection
    const handleVendorChange = (selectedOption: VendorOption | null) => {
        if (selectedOption) {
            handleInputChange('vendorId', selectedOption.vendorId);
            handleInputChange('vendorName', selectedOption.vendorName);
        } else {
            handleInputChange('vendorId', '');
            handleInputChange('vendorName', '');
        }
    };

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
                ...(prev[parent] as Record<string, unknown>),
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
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader className="bg-blue-50 dark:bg-gray-800 -mx-6 -mt-6 px-6 pt-6 pb-4">
                    <div className="flex items-center gap-3 pb-2">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                            <CreditCard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold">
                                Process Payment Transaction
                            </DialogTitle>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Record a new payment transaction
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Vendor Information */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Vendor Information
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <DetailRow
                                label="Vendor Name"
                                value={formData.vendorName || 'Select a vendor'}
                                icon={<User className="w-3 h-3" />}
                            />
                            <DetailRow
                                label="Vendor ID"
                                value={formData.vendorId || 'Auto-populated'}
                                icon={<User className="w-3 h-3" />}
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Search & Select Vendor
                                </label>
                                <Select
                                    options={vendorOptions}
                                    onChange={handleVendorChange}
                                    onInputChange={searchVendors}
                                    placeholder="Search vendors..."
                                    isLoading={isLoadingVendors}
                                    isClearable
                                    noOptionsMessage={({ inputValue }) =>
                                        inputValue.length < 2
                                            ? 'Type at least 2 characters to search'
                                            : 'No vendors found'
                                    }
                                    className="react-select-container"
                                    classNamePrefix="react-select"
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
                                    checked={formData.paymentType === 'rental'}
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
                                        formData.paymentType === 'water_billing'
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
                        <div className="space-y-2 p-3 bg-gray-50 dark:bg-[#0F111A] rounded-lg">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                Rental Details
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                                            formData.rentalPeriod?.startDate ||
                                            ''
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
                                            formData.rentalPeriod?.endDate || ''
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
                        <div className="space-y-2 p-3 bg-gray-50 dark:bg-[#0F111A] rounded-lg">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                Water Billing Details
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                    <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Payment Details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Payment Method
                                </label>
                                <input
                                    type="text"
                                    value="Cash"
                                    readOnly
                                    className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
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

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">
                            <CreditCard className="w-4 h-4 mr-2" />
                            Process Payment
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
