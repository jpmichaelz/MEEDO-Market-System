import { useState } from 'react';
import { useDebounceValidation } from './useDebounceValidation';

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

    // Define validation rules
    const validationRules = {
        first_name: (value: string) => {
            if (!value.trim()) return 'First name is required';
            return null;
        },
        last_name: (value: string) => {
            if (!value.trim()) return 'Last name is required';
            return null;
        },
        email: (value: string) => {
            if (!value.trim()) return 'Email is required';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Invalid email format';
            return null;
        },
        username: (value: string) => {
            if (!value.trim()) return 'Username is required';
            if (value.length < 3) return 'Username must be at least 3 characters';
            return null;
        },
        password: (value: string) => {
            if (!value) return 'Password is required';
            if (value.length < 8) return 'Password must be at least 8 characters';
            return null;
        },
        password_confirmation: (value: string) => {
            if (!value) return 'Password confirmation is required';
            if (value !== formData.password) return 'Passwords do not match';
            return null;
        }
    };

    // Use our custom debounce validation hook
    const { errors, validateField, clearAllErrors } = useDebounceValidation(validationRules);

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Trigger debounced validation
        validateField(field, value);
    };

    const validateStep1 = () => {
        // Validate all fields immediately (no debounce)
        const fields = ['first_name', 'last_name', 'email', 'username', 'password', 'password_confirmation'];
        
        // Perform immediate validation without debounce
        const immediateErrors: Record<string, string> = {};
        
        fields.forEach(field => {
            const value = formData[field as keyof FormValidationData];
            let error: string | null = null;
            
            // Explicit type-safe validation rule lookup
            switch (field) {
                case 'first_name':
                    error = validationRules.first_name(value);
                    break;
                case 'last_name':
                    error = validationRules.last_name(value);
                    break;
                case 'email':
                    error = validationRules.email(value);
                    break;
                case 'username':
                    error = validationRules.username(value);
                    break;
                case 'password':
                    error = validationRules.password(value);
                    break;
                case 'password_confirmation':
                    error = validationRules.password_confirmation(value);
                    break;
            }
            
            if (error) {
                immediateErrors[field] = error;
            }
            // Also trigger debounced validation for UI feedback
            validateField(field, value);
        });

        // Check if there are any immediate errors
        return Object.keys(immediateErrors).length === 0;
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
        clearAllErrors();
    };

    return {
        formData,
        formErrors: errors,
        handleInputChange,
        validateStep1,
        resetForm
    };
}