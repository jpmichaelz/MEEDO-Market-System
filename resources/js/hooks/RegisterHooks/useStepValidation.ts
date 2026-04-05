import { useState } from 'react';

interface FormValidationData {
    first_name: string;
    last_name: string;
    email: string;
    username: string;
    password: string;
    password_confirmation: string;
}

interface UseStepValidationReturn {
    formData: FormValidationData;
    formErrors: Record<string, string>;
    handleInputChange: (field: string, value: string) => void;
    validateStep1: () => boolean;
    resetForm: () => void;
}

export function useStepValidation(): UseStepValidationReturn {
    const [formData, setFormData] = useState<FormValidationData>({
        first_name: '',
        last_name: '',
        email: '',
        username: '',
        password: '',
        password_confirmation: ''
    });

    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const validateStep1 = () => {
        const errors: Record<string, string> = {};
        
        if (!formData.first_name.trim()) {
            errors.first_name = 'First name is required';
        }
        
        if (!formData.last_name.trim()) {
            errors.last_name = 'Last name is required';
        }
        
        if (!formData.email.trim()) {
            errors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
        }
        
        if (!formData.username.trim()) {
            errors.username = 'Username is required';
        }
        
        if (!formData.password) {
            errors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            errors.password = 'Password must be at least 8 characters';
        }
        
        if (!formData.password_confirmation) {
            errors.password_confirmation = 'Password confirmation is required';
        } else if (formData.password !== formData.password_confirmation) {
            errors.password_confirmation = 'Passwords do not match';
        }
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const resetForm = () => {
        setFormData({
            first_name: '',
            last_name: '',
            email: '',
            username: '',
            password: '',
            password_confirmation: ''
        });
        setFormErrors({});
    };

    return {
        formData,
        formErrors,
        handleInputChange,
        validateStep1,
        resetForm
    };
}