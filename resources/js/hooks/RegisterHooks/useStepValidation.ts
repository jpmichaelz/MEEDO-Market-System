import { useCallback, useRef, useState } from 'react';
import { useDebounceValidation } from './useDebounceValidation';

interface FormValidationData {
    first_name: string;
    middle_name?: string;
    last_name: string;
    email: string;
    birthdate: string;
    sex: string;
    occupation: string;
    username: string;
    password: string;
    password_confirmation: string;
}

export interface StepValidationResult {
    isValid: boolean;
    errors: Record<string, string>;
    firstError: string | null;
}

interface UseStepValidationReturn {
    formData: FormValidationData;
    formErrors: Record<string, string>;
    handleInputChange: (field: string, value: string) => void;
    validateStep1: () => StepValidationResult;
    validateStep2: () => StepValidationResult;
    validateStep3: () => StepValidationResult;
    validateStep4: () => StepValidationResult;
    resetForm: () => void;
}


export function useStepValidation(): UseStepValidationReturn {
    const [formData, setFormData] = useState<FormValidationData>({
        first_name: '',
        middle_name: '',
        last_name: '',
        email: '',
        birthdate: '',
        sex: '',
        occupation: '',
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
        middle_name: (_value?: string) => {
            return null; // Optional
        },
        last_name: (value: string) => {
            if (!value.trim()) return 'Last name is required';
            return null;
        },
        email: (value: string) => {
            if (!value || !value.trim()) return null; // Don't show 'Email is required' while typing, only when validating on submit/step advance
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Invalid email format (e.g. name@example.com)';
            return null;
        },
        birthdate: (value: string) => {
            if (!value.trim()) return 'Birthdate is required';
            const date = new Date(value);
            if (isNaN(date.getTime())) return 'Invalid date';
            const today = new Date();
            let age = today.getFullYear() - date.getFullYear();
            const m = today.getMonth() - date.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < date.getDate())) age--;
            if (age < 18) return 'Must be at least 18 years old';
            if (age > 100) return 'Invalid birthdate';
            return null;
        },
        sex: (value: string) => {
            if (!value.trim()) return 'Sex is required';
            if (!['male', 'female'].includes(value)) return 'Select a valid option';
            return null;
        },
        occupation: (value: string) => {
            if (!value.trim()) return 'Occupation is required';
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
            if (!/[a-z]/.test(value) || !/[A-Z]/.test(value)) return 'Password must contain uppercase and lowercase letters';
            if (!/\d/.test(value)) return 'Password must contain at least 1 number';
            if (!/[^A-Za-z0-9\s]/.test(value)) return 'Password must contain at least 1 symbol';
            return null;
        },
        password_confirmation: (value: string) => {
            if (!value) return 'Password confirmation is required';
            if (value !== formData.password) return 'Passwords do not match';
            return null;
        }
    };

    // Use our custom debounce validation hook (400ms debounce for comfortable typing)
    const { errors, validateField, clearAllErrors, setImmediateErrors } = useDebounceValidation(validationRules, 400);

    const checkAvailability = useCallback(async (field: string, value: string) => {
        if (!value || !value.trim()) return;
        const cleanVal = value.trim();

        if (field === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanVal)) {
            try {
                const res = await fetch(`/check-email?email=${encodeURIComponent(cleanVal)}`);
                const data = await res.json();
                if (!data.available && data.message) {
                    setImmediateErrors({ email: data.message });
                }
            } catch (err) {
                // silently ignore network check failure
            }
        } else if (field === 'username' && cleanVal.length >= 3) {
            try {
                const res = await fetch(`/check-username?username=${encodeURIComponent(cleanVal)}`);
                const data = await res.json();
                if (!data.available && data.message) {
                    setImmediateErrors({ username: data.message });
                }
            } catch (err) {
                // silently ignore network check failure
            }
        }
    }, [setImmediateErrors]);

    // Ref to debounce backend checks
    const availabilityTimeouts = useRef<Record<string, any>>({});

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Trigger debounced local validation
        validateField(field, value);

        // Trigger debounced server uniqueness check
        if (field === 'email' || field === 'username') {
            if (availabilityTimeouts.current[field]) {
                clearTimeout(availabilityTimeouts.current[field]);
            }
            availabilityTimeouts.current[field] = setTimeout(() => {
                checkAvailability(field, value);
            }, 600);
        }
    };

    const validateFields = (fields: string[]): StepValidationResult => {
        const immediateErrors: Record<string, string> = {};
        
        fields.forEach(field => {
            const value = formData[field as keyof FormValidationData] ?? '';
            let error: string | null = null;
            
            switch (field) {
                case 'first_name':
                    error = validationRules.first_name(value);
                    break;
                case 'middle_name':
                    error = validationRules.middle_name(value);
                    break;
                case 'last_name':
                    error = validationRules.last_name(value);
                    break;
                case 'email':
                    if (!value.trim()) {
                        error = 'Email is required';
                    } else {
                        error = validationRules.email(value);
                    }
                    break;
                case 'birthdate':
                    error = validationRules.birthdate(value);
                    break;
                case 'sex':
                    error = validationRules.sex(value);
                    break;
                case 'occupation':
                    error = validationRules.occupation(value);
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
        });

        // Immediately update errors in state so UI displays feedback synchronously
        setImmediateErrors(immediateErrors, fields);

        const errorList = Object.values(immediateErrors);
        return {
            isValid: errorList.length === 0,
            errors: immediateErrors,
            firstError: errorList[0] || null,
        };
    };

    const validateStep1 = () => {
        return validateFields(['first_name', 'last_name', 'birthdate', 'sex', 'occupation']);
    };

    const validateStep2 = () => {
        return validateFields(['email']);
    };

    const validateStep3 = (): StepValidationResult => {
        return { isValid: true, errors: {}, firstError: null };
    };

    const validateStep4 = () => {
        return validateFields(['username', 'password', 'password_confirmation']);
    };

    const resetForm = () => {
        setFormData({
            first_name: '',
            middle_name: '',
            last_name: '',
            email: '',
            birthdate: '',
            sex: '',
            occupation: '',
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
        validateStep2,
        validateStep3,
        validateStep4,
        resetForm
    };
}