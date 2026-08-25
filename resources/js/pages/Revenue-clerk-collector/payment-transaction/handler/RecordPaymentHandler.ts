import { useEffect, useState, type FormEvent } from 'react';

import type { Payment } from '../payment_types';

export interface RecordPaymentData {
    paymentId: number;
    amount: string;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    paymentDate: string;
    notes?: string;
}

export type RecordPaymentErrors = Partial<Record<keyof RecordPaymentData, string>>;

// Default/empty form state, used on initial mount and after closing the modal
export function createInitialRecordPaymentData(): RecordPaymentData {
    return {
        paymentId: 0,
        amount: '0',
        paymentMethod: 'cash',
        paymentDate: new Date().toISOString().split('T')[0], // defaults to today (YYYY-MM-DD)
        notes: '',
    };
}

interface UseRecordPaymentHandlerProps {
    payment: Payment | null;
    onSubmit: (data: RecordPaymentData) => void;
    onClose: () => void;
}

// Encapsulates all form state + logic for the "record payment" modal,
// so the component itself only needs to wire up inputs/handlers.
export function useRecordPaymentHandler({
    payment,
    onSubmit,
    onClose,
}: UseRecordPaymentHandlerProps) {
    const [formData, setFormData] = useState<RecordPaymentData>(
        createInitialRecordPaymentData(),
    );
    const [errors, setErrors] = useState<RecordPaymentErrors>({});

    // Whenever a new/different payment is passed in, pre-fill the form with
    // that payment's details (remaining balance, vendor/stall info, etc.).
    // The id check prevents this from re-running and clobbering user input
    // on every re-render for the same payment.
    useEffect(() => {
        if (payment && payment.id !== formData.paymentId) {
            // Deferred via setTimeout to avoid a synchronous state update
            // during render/effect timing issues (e.g. modal mount animations).
            const timer = setTimeout(() => {
                setFormData({
                    paymentId: payment.id,
                    // Prefer the outstanding balance if there is one, otherwise fall back to the full amount
                    amount: (payment.balance || payment.amount).toString(),
                    paymentMethod: 'cash', // reset to default method each time a new payment loads
                    paymentDate: new Date().toISOString().split('T')[0],
                    notes: `Payment for ${payment.vendorName} - ${payment.stallNumber}`,
                });
            }, 0);

            // Cleanup: cancel the pending update if the effect re-runs/unmounts first
            return () => clearTimeout(timer);
        }
    }, [payment, formData.paymentId]);

    // Generic field updater for controlled inputs; also clears any existing
    // validation error on that field as soon as the user edits it.
    const handleInputChange = (
        field: keyof RecordPaymentData,
        value: string,
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    // Validates required fields and business rules (e.g. amount can't exceed
    // the remaining balance). Populates `errors` and returns whether the form is valid.
    const validateForm = () => {
        const newErrors: RecordPaymentErrors = {};

        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            newErrors.amount = 'Valid amount is required';
        }
        if (!formData.paymentDate) {
            newErrors.paymentDate = 'Payment date is required';
        }
        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Payment method is required';
        }

        // Only enforce the balance cap if the payment actually has an outstanding balance
        if (payment && payment.balance && payment.balance > 0) {
            const amount = parseFloat(formData.amount);
            if (amount > payment.balance) {
                newErrors.amount = `Amount cannot exceed balance of ₱${payment.balance.toLocaleString()}`;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Form submit handler: prevents default browser submission,
    // validates, and only calls onSubmit if everything checks out.
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
        }
    };

    // Resets the form back to a blank state and notifies the parent to close the modal.
    // (Note: resets manually here instead of calling createInitialRecordPaymentData(),
    // so amount/notes end up as '' rather than '0'/'' — worth double-checking this is intentional.)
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

    return {
        formData,
        errors,
        handleInputChange,
        handleSubmit,
        handleClose,
    };
}
