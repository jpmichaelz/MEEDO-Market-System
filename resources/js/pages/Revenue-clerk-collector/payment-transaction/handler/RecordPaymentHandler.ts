import { useEffect, useRef, useState, type FormEvent } from 'react';

import type { Payment } from '../payment_types';

export interface RecordPaymentData {
    paymentId: number;
    amount: string;
    paymentMethod: 'cash' | 'gcash';
    paymentDate: string;
    or_number?: string;
    advance_or_number?: string;
    notes?: string;
    idempotency_key?: string;
}

export type RecordPaymentErrors = Partial<Record<keyof RecordPaymentData, string>>;

export interface MonthAllocation {
    monthIndex: number;
    monthName: string;
    isCurrentMonth: boolean;
    isOverdue?: boolean;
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

// Mirrors OfficialReceiptService::incrementOrString (keeps prefix, zero-padding, letter suffix)
export function incrementOrString(orNumber: string): string {
    const trimmed = orNumber.trim();
    const match = trimmed.match(/^(.*?)(\d+)(\s*[A-Za-z]*)$/);
    if (!match) return trimmed ? `${trimmed}-1` : '';
    const [, prefix, digits, suffix] = match;
    const next = (parseInt(digits, 10) + 1).toString().padStart(digits.length, '0');
    return `${prefix}${next}${suffix}`;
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
    const unpaidBills = payment.unpaidBills && payment.unpaidBills.length > 0 ? payment.unpaidBills : null;

    const months: MonthAllocation[] = [];
    let remainingAmount = totalAmount;
    let monthIdx = 0;

    const baseDate = new Date();
    const currentMonthDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
    const currentMonthLabel = currentMonthDate.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
    });

    if (unpaidBills && unpaidBills.length > 0) {
        // 1. Waterfall allocation across actual server-provided unpaid billing envelopes
        for (const bill of unpaidBills) {
            if (remainingAmount <= 0) break;

            const billDue = bill.remainingBalance > 0
                ? bill.remainingBalance
                : Math.max(0, bill.amountDue - bill.amountPaid);

            if (billDue <= 0) continue;

            const allocation = Math.min(remainingAmount, billDue);
            const isFull = allocation >= billDue;
            const remaining = Math.max(0, billDue - allocation);

            // Check if this unpaid bill is for current month or overdue
            const isCurrentMonth = bill.monthLabel.toLowerCase().includes(currentMonthLabel.toLowerCase());
            const isOverdue = !isCurrentMonth && bill.status === 'overdue';
            const billMonthDate = new Date(bill.monthLabel);
            const isFutureBill = !isCurrentMonth && !isNaN(billMonthDate.getTime()) && billMonthDate > currentMonthDate;

            months.push({
                monthIndex: monthIdx,
                monthName: bill.monthLabel,
                isCurrentMonth,
                isOverdue,
                isAdvance: isFutureBill,
                amountAllocated: allocation,
                monthDue: billDue,
                status: isFull ? 'full' : 'partial',
                remainingBalance: remaining,
            });

            remainingAmount -= allocation;
            monthIdx++;
        }
    } else {
        // No itemized unpaid bills provided: settle current due first
        const currentDue = payment.balance && payment.balance > 0 ? payment.balance : monthlyRate;
        const currentAllocation = Math.min(remainingAmount, currentDue);
        const isCurrentFull = currentAllocation >= currentDue;
        const currentRemaining = Math.max(0, currentDue - currentAllocation);

        months.push({
            monthIndex: 0,
            monthName: currentMonthLabel,
            isCurrentMonth: true,
            isOverdue: Boolean(payment.overdueBalance && payment.overdueBalance > 0),
            isAdvance: false,
            amountAllocated: currentAllocation,
            monthDue: currentDue,
            status: isCurrentFull ? 'full' : 'partial',
            remainingBalance: currentRemaining,
        });

        remainingAmount -= currentAllocation;
        monthIdx++;
    }

    // 2. Advance Months (if remainingAmount still > 0 after settling all overdue/current envelopes)
    let advanceStep = 1;
    while (remainingAmount > 0) {
        const advDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + advanceStep, 1);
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
            isOverdue: false,
            isAdvance: true,
            amountAllocated: advAllocation,
            monthDue: monthlyRate,
            status: isAdvFull ? 'full' : 'partial',
            remainingBalance: advRemaining,
        });

        remainingAmount -= advAllocation;
        monthIdx++;
        advanceStep++;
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
    const [suggestedOr, setSuggestedOr] = useState<string>('');
    const [isDuplicateOr, setIsDuplicateOr] = useState<boolean>(false);
    const [isCheckingOr, setIsCheckingOr] = useState<boolean>(false);

    // Split: overdue/current months get OR #1, future (advance) months get OR #2
    const breakdown = calculatePaymentBreakdown(payment, formData.amount);
    const hasAdvanceSplit =
        breakdown.months.some((m) => m.isAdvance) &&
        breakdown.months.some((m) => !m.isAdvance);
    const advanceOrManual = useRef(false);
    const [isDuplicateAdvanceOr, setIsDuplicateAdvanceOr] = useState(false);

    // Auto-follow: OR #2 = OR #1 + 1 until the clerk edits OR #2 by hand
    useEffect(() => {
        if (advanceOrManual.current) return;
        const base = formData.or_number?.trim();
        const next = base ? incrementOrString(base) : '';
        setFormData((prev) =>
            prev.advance_or_number === next
                ? prev
                : { ...prev, advance_or_number: next },
        );
    }, [formData.or_number, formData.paymentId, hasAdvanceSplit]);

    // Debounced duplicate check for OR #2
    useEffect(() => {
        const trimmed = formData.advance_or_number?.trim();
        if (
            !hasAdvanceSplit ||
            !trimmed ||
            (typeof navigator !== 'undefined' && !navigator.onLine)
        ) {
            setIsDuplicateAdvanceOr(false);
            return;
        }
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `/rcc/payment-transaction/check-or-number?or_number=${encodeURIComponent(trimmed)}`,
                );
                if (res.ok) {
                    const data = await res.json();
                    setIsDuplicateAdvanceOr(Boolean(data.is_taken));
                }
            } catch {
                // Ignore network issues for check
            }
        }, 350);
        return () => clearTimeout(timer);
    }, [formData.advance_or_number, hasAdvanceSplit]);

    // Fetch next sequential OR number (only if online)
    const fetchNextOr = async () => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            return;
        }

        try {
            const res = await fetch('/rcc/payment-transaction/next-or-number');
            if (res.ok) {
                const data = await res.json();
                if (data.next_or_number) {
                    setSuggestedOr(data.next_or_number);
                    setFormData((prev) => ({
                        ...prev,
                        or_number: data.next_or_number,
                    }));
                }
            }
        } catch {
            // fallback gracefully
        }
    };

    // Debounced check for duplicate OR number
    useEffect(() => {
        const trimmedOr = formData.or_number?.trim();
        if (!trimmedOr || (typeof navigator !== 'undefined' && !navigator.onLine)) {
            setIsDuplicateOr(false);
            setIsCheckingOr(false);
            return;
        }

        setIsCheckingOr(true);
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `/rcc/payment-transaction/check-or-number?or_number=${encodeURIComponent(trimmedOr)}`,
                );
                if (res.ok) {
                    const data = await res.json();
                    if (data.is_taken) {
                        setIsDuplicateOr(true);
                        setErrors((prev) => ({
                            ...prev,
                            or_number:
                                'Duplicate OR: This Official Receipt serial is already registered in the system.',
                        }));
                    } else {
                        setIsDuplicateOr(false);
                        setErrors((prev) => {
                            const { or_number: _, ...rest } = prev;
                            return rest;
                        });
                    }
                }
            } catch {
                // Ignore network issues for check
            } finally {
                setIsCheckingOr(false);
            }
        }, 350);

        return () => clearTimeout(timer);
    }, [formData.or_number]);

    // Prefetch OR number once so the modal opens pre-filled
    useEffect(() => {
        fetchNextOr();
    }, []);

    useEffect(() => {
        if (payment && payment.id !== formData.paymentId) {
            const timer = setTimeout(() => {
                advanceOrManual.current = false;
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
        if (field === 'advance_or_number') {
            advanceOrManual.current = true;
        } else if (field === 'or_number') {
            advanceOrManual.current = false;
        }
        setFormData((prev) => ({ ...prev, [field]: value }));

        // Clear error or perform reactive check
        if (field === 'amount') {
            const num = parseFloat(value);
            if (value === '' || isNaN(num) || num <= 0) {
                setErrors((prev) => ({
                    ...prev,
                    amount: 'Payment amount must be greater than ₱0.00.',
                }));
            } else if (num > 100000) {
                setErrors((prev) => ({
                    ...prev,
                    amount: 'Payment amount cannot exceed ₱100,000.00.',
                }));
            } else {
                setErrors((prev) => ({ ...prev, amount: '' }));
            }
        } else if (field === 'paymentDate') {
            const todayStr = new Date().toLocaleDateString('en-CA');
            if (value && value > todayStr) {
                setErrors((prev) => ({
                    ...prev,
                    paymentDate:
                        'Payment date cannot be in the future. Please select today or a past date.',
                }));
            } else {
                setErrors((prev) => ({ ...prev, paymentDate: '' }));
            }
        } else if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: RecordPaymentErrors = {};

        const numAmount = parseFloat(formData.amount);
        if (!formData.amount || isNaN(numAmount) || numAmount <= 0) {
            newErrors.amount = 'Payment amount must be greater than ₱0.00.';
        } else if (numAmount > 100000) {
            newErrors.amount = 'Payment amount cannot exceed ₱100,000.00.';
        }
        if (!formData.paymentDate) {
            newErrors.paymentDate = 'Payment date is required';
        } else {
            const todayStr = new Date().toLocaleDateString('en-CA');
            if (formData.paymentDate > todayStr) {
                newErrors.paymentDate =
                    'Payment date cannot be in the future. Please select today or a past date.';
            }
        }
        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Payment method is required';
        }
        if (isDuplicateOr) {
            newErrors.or_number =
                'Duplicate OR: Please use a valid, unused Official Receipt booklet number.';
        }
        if (hasAdvanceSplit) {
            const advOr = formData.advance_or_number?.trim();
            if (!advOr) {
                newErrors.advance_or_number =
                    'Advance OR number is required for the advance months.';
            } else if (advOr === formData.or_number?.trim()) {
                newErrors.advance_or_number =
                    'Advance OR must be different from the first OR number.';
            } else if (isDuplicateAdvanceOr) {
                newErrors.advance_or_number =
                    'Duplicate OR: This advance Official Receipt is already registered.';
            }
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

    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    const handleBackToEntry = () => {
        setIsSubmitting(false);
        setStep('entry');
    };

    const handleSubmit = (e?: FormEvent) => {
        if (e) e.preventDefault();
        if (isSubmitting) return;

        if (validateForm()) {
            setIsSubmitting(true);
            onSubmit(
                hasAdvanceSplit
                    ? formData
                    : { ...formData, advance_or_number: undefined },
            );
        }
    };

    const handleClose = () => {
        advanceOrManual.current = false;
        setIsSubmitting(false);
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

    return {
        step,
        formData,
        errors,
        breakdown,
        hasAdvanceSplit,
        isDuplicateAdvanceOr,
        suggestedOr,
        isDuplicateOr,
        isCheckingOr,
        isSubmitting,
        setIsSubmitting,
        handleInputChange,
        handleProceedToReview,
        handleBackToEntry,
        handleSubmit,
        handleClose,
    };
}
