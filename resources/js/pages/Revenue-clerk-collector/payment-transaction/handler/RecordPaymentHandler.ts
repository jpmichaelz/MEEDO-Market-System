import { useEffect, useState, type FormEvent } from 'react';

import type { Payment } from '../payment_types';

export interface RecordPaymentData {
    paymentId: number;
    amount: string;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    paymentDate: string;
    notes?: string;
}

export function createInitialRecordPaymentData(): RecordPaymentData {
    return {
        paymentId: 0,
        amount: '0',
        paymentMethod: 'cash',
        paymentDate: new Date().toISOString().split('T')[0],
        notes: '',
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
    const [formData, setFormData] = useState<RecordPaymentData>(
        createInitialRecordPaymentData(),
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (payment && payment.id !== formData.paymentId) {
            const timer = setTimeout(() => {
                setFormData({
                    paymentId: payment.id,
                    amount: (payment.balance || payment.amount).toString(),
                    paymentMethod: 'cash',
                    paymentDate: new Date().toISOString().split('T')[0],
                    notes: `Payment for ${payment.vendorName} - ${payment.stallNumber}`,
                });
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
        const newErrors: Record<string, string> = {};

        if (!formData.amount || parseFloat(formData.amount) <= 0) {
            newErrors.amount = 'Valid amount is required';
        }
        if (!formData.paymentDate) {
            newErrors.paymentDate = 'Payment date is required';
        }
        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Payment method is required';
        }

        if (payment && payment.balance && payment.balance > 0) {
            const amount = parseFloat(formData.amount);
            if (amount > payment.balance) {
                newErrors.amount = `Amount cannot exceed balance of ₱${payment.balance.toLocaleString()}`;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: FormEvent) => {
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

    return {
        formData,
        errors,
        handleInputChange,
        handleSubmit,
        handleClose,
    };
}
