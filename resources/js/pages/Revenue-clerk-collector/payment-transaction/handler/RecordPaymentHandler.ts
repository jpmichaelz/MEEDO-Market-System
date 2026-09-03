import { useEffect, useState, type FormEvent } from 'react';

import type { Payment } from '../payment_types';

export interface RecordPaymentData {
    paymentId: number;
    amount: string;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    paymentDate: string;
    or_number?: string;
    notes?: string;
    idempotency_key?: string;
}

export type RecordPaymentErrors = Partial<Record<keyof RecordPaymentData, string>>;

export interface MonthAllocation {
    monthIndex: number;
    monthName: string;
    isCurrentMonth: boolean;
    isAdvance: boolean;
    amountAllocated: number;
    monthDue: number;
    status: 'full' | 'partial';
    remainingBalance: number;
}

export interface PaymentBreakdown {
    totalAmount: number;
    fullMonthsCount: number;
    hasPartialMonth: boolean;
    partialMonthAmount: number;
    remainingTenancyBalance: number;
    months: MonthAllocation[];
}

// Helper to generate UUID for idempotency token
function generateIdempotencyKey(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return `pay_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Convert numbers into Philippine Peso currency text representation
export function numberToWords(amount: number): string {
    if (isNaN(amount) || amount <= 0) return 'Zero Pesos Only';

    const ones = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
        'Seventeen', 'Eighteen', 'Nineteen',
    ];
    const tens = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
    ];

    function convertGroup(n: number): string {
        let str = '';
        if (n >= 100) {
            str += `${ones[Math.floor(n / 100)]} Hundred `;
            n %= 100;
        }
        if (n >= 20) {
            str += `${tens[Math.floor(n / 10)]} `;
            n %= 10;
        }
        if (n > 0) {
            str += `${ones[n]} `;
        }
        return str.trim();
    }

    const wholePart = Math.floor(amount);
    const decimalPart = Math.round((amount - wholePart) * 100);

    if (wholePart === 0 && decimalPart === 0) return 'Zero Pesos Only';

    let result = '';

    if (wholePart >= 1000000) {
        result += `${convertGroup(Math.floor(wholePart / 1000000))} Million `;
    }
    if (wholePart % 1000000 >= 1000) {
        result += `${convertGroup(Math.floor((wholePart % 1000000) / 1000))} Thousand `;
    }
    if (wholePart % 1000 > 0 || wholePart === 0) {
        result += `${convertGroup(wholePart % 1000)} `;
    }

    result = result.trim() + ' Pesos';

    if (decimalPart > 0) {
        result += ` and ${decimalPart}/100`;
    } else {
        result += ' Only';
    }

    return result.replace(/\s+/g, ' ');
}

// Compute waterfall month allocation breakdown
export function calculatePaymentBreakdown(
    payment: Payment | null,
    amountStr: string
): PaymentBreakdown {
    const totalAmount = parseFloat(amountStr) || 0;
    if (!payment || totalAmount <= 0) {
        return {
            totalAmount: 0,
            fullMonthsCount: 0,
            hasPartialMonth: false,
            partialMonthAmount: 0,
            remainingTenancyBalance: 0,
            months: [],
        };
    }

    const monthlyRate = payment.stallRentalRate || payment.amount || 3000;
    const currentDue = payment.balance && payment.balance > 0 ? payment.balance : monthlyRate;

    const months: MonthAllocation[] = [];
    let remainingAmount = totalAmount;
    let monthIdx = 0;

    const baseDate = new Date();

    // 1. Current Due Month
    const currentMonthDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
    const currentMonthLabel = currentMonthDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    const currentAllocation = Math.min(remainingAmount, currentDue);
    const isCurrentFull = currentAllocation >= currentDue;
    const currentRemaining = Math.max(0, currentDue - currentAllocation);

    months.push({
        monthIndex: 0,
        monthName: currentMonthLabel,
        isCurrentMonth: true,
        isAdvance: false,
        amountAllocated: currentAllocation,
        monthDue: currentDue,
        status: isCurrentFull ? 'full' : 'partial',
        remainingBalance: currentRemaining,
    });

    remainingAmount -= currentAllocation;
    monthIdx++;

    // 2. Advance Months
    while (remainingAmount > 0) {
        const advDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthIdx, 1);
        const advMonthLabel = advDate.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
        });

        const advAllocation = Math.min(remainingAmount, monthlyRate);
        const isAdvFull = advAllocation >= monthlyRate;
        const advRemaining = Math.max(0, monthlyRate - advAllocation);

        months.push({
            monthIndex: monthIdx,
            monthName: advMonthLabel,
            isCurrentMonth: false,
            isAdvance: true,
            amountAllocated: advAllocation,
            monthDue: monthlyRate,
            status: isAdvFull ? 'full' : 'partial',
            remainingBalance: advRemaining,
        });

        remainingAmount -= advAllocation;
        monthIdx++;
    }

    const fullMonthsCount = months.filter((m) => m.status === 'full').length;
    const lastMonth = months[months.length - 1];
    const hasPartialMonth = lastMonth ? lastMonth.status === 'partial' : false;
    const partialMonthAmount = hasPartialMonth ? lastMonth.amountAllocated : 0;
    const remainingTenancyBalance = lastMonth && hasPartialMonth ? lastMonth.remainingBalance : 0;

    return {
        totalAmount,
        fullMonthsCount,
        hasPartialMonth,
        partialMonthAmount,
        remainingTenancyBalance,
        months,
    };
}

export function createInitialRecordPaymentData(): RecordPaymentData {
    return {
        paymentId: 0,
        amount: '0',
        paymentMethod: 'cash',
        paymentDate: new Date().toISOString().split('T')[0],
        or_number: '',
        notes: '',
        idempotency_key: generateIdempotencyKey(),
    };
}

interface UseRecordPaymentHandlerProps {
    payment: Payment | null;
    onSubmit: (data: RecordPaymentData) => void;
    onClose: () => void;
}

export function useRecordPaymentHandler({
    payment,
    onSubmit,
    onClose,
}: UseRecordPaymentHandlerProps) {
    const [step, setStep] = useState<'entry' | 'review'>('entry');
    const [formData, setFormData] = useState<RecordPaymentData>(
        createInitialRecordPaymentData(),
    );
    const [errors, setErrors] = useState<RecordPaymentErrors>({});
    const [suggestedOr, setSuggestedOr] = useState<string>('5019981 B');

    // Fetch next sequential OR number
    const fetchNextOr = async () => {
        try {
            const res = await fetch('/rcc/payment-transaction/next-or-number');
            if (res.ok) {
                const data = await res.json();
                if (data.next_or_number) {
                    setSuggestedOr(data.next_or_number);
                    setFormData((prev) => ({
                        ...prev,
                        or_number: prev.or_number || data.next_or_number,
                    }));
                }
            }
        } catch {
            // fallback gracefully
        }
    };

    useEffect(() => {
        if (payment && payment.id !== formData.paymentId) {
            const timer = setTimeout(() => {
                setFormData({
                    paymentId: payment.id,
                    amount: (payment.balance || payment.amount || 0).toString(),
                    paymentMethod: 'cash',
                    paymentDate: new Date().toISOString().split('T')[0],
                    or_number: suggestedOr,
                    notes: `Payment for ${payment.vendorName} - ${payment.stallNumber}`,
                    idempotency_key: generateIdempotencyKey(),
                });
                setStep('entry');
                fetchNextOr();
            }, 0);

            return () => clearTimeout(timer);
        }
    }, [payment, formData.paymentId]);

    const handleInputChange = (
        field: keyof RecordPaymentData,
        value: string,
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: RecordPaymentErrors = {};

        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            newErrors.amount = 'Valid payment amount is required';
        }
        if (!formData.paymentDate) {
            newErrors.paymentDate = 'Payment date is required';
        }
        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Payment method is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleProceedToReview = (e?: FormEvent) => {
        if (e) e.preventDefault();
        if (validateForm()) {
            setStep('review');
            return true;
        }
        return false;
    };

    const handleBackToEntry = () => {
        setStep('entry');
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
        }
    };

    const handleClose = () => {
        setStep('entry');
        setFormData({
            paymentId: 0,
            amount: '',
            paymentMethod: 'cash',
            paymentDate: new Date().toISOString().split('T')[0],
            or_number: '',
            notes: '',
        });
        setErrors({});
        onClose();
    };

    const breakdown = calculatePaymentBreakdown(payment, formData.amount);

    return {
        step,
        formData,
        errors,
        breakdown,
        suggestedOr,
        handleInputChange,
        handleProceedToReview,
        handleBackToEntry,
        handleSubmit,
        handleClose,
    };
}
