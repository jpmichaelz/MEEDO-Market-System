import { useState, useCallback, useRef } from 'react';

interface ValidationRule {
    (value: string): string | null;
}

interface ValidationRules {
    [field: string]: ValidationRule;
}

interface UseDebounceValidationReturn {
    errors: Record<string, string>;
    validateField: (field: string, value: string) => void;
    clearError: (field: string) => void;
    clearAllErrors: () => void;
    setImmediateErrors: (newErrors: Record<string, string>, fieldsToClear?: string[]) => void;
}

/**
 * Custom hook for debounced form validation
 * 
 * @param validationRules - Object with field names and their validation functions
 * @param delay - Debounce delay in milliseconds (default: 300ms)
 */
export function useDebounceValidation(
    validationRules: ValidationRules,
    delay: number = 300
): UseDebounceValidationReturn {
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Refs for debouncing
    const timeoutRefs = useRef<Record<string, NodeJS.Timeout | null>>({});
    const latestValues = useRef<Record<string, string>>({});

    // Clear timeout for specific field
    const clearFieldTimeout = useCallback((field: string) => {
        if (timeoutRefs.current[field]) {
            clearTimeout(timeoutRefs.current[field]);
            timeoutRefs.current[field] = null;
        }
    }, []);

    // Debounced validation function
    const validateField = useCallback((field: string, value: string) => {
        // Clear previous timeout for this field
        clearFieldTimeout(field);

        // Store the latest value
        latestValues.current[field] = value;

        // Set new timeout
        timeoutRefs.current[field] = setTimeout(() => {
            // Only validate if this is still the latest value
            if (latestValues.current[field] === value) {
                const validationRule = validationRules[field];
                
                if (validationRule) {
                    const error = validationRule(value);
                    
                    setErrors(prev => ({
                        ...prev,
                        [field]: error || ''
                    }));
                }

                // Clear timeout reference
                timeoutRefs.current[field] = null;
            }
        }, delay);
    }, [validationRules, delay, clearFieldTimeout]);

    // Set errors immediately and synchronously (e.g. on step advance or submit)
    const setImmediateErrors = useCallback((newErrors: Record<string, string>, fieldsToClear?: string[]) => {
        if (fieldsToClear) {
            fieldsToClear.forEach(field => clearFieldTimeout(field));
        } else {
            Object.keys(timeoutRefs.current).forEach(field => clearFieldTimeout(field));
        }

        setErrors(prev => {
            const next = { ...prev };
            if (fieldsToClear) {
                fieldsToClear.forEach(f => {
                    delete next[f];
                });
            }
            return {
                ...next,
                ...newErrors,
            };
        });
    }, [clearFieldTimeout]);

    // Clear error for specific field
    const clearError = useCallback((field: string) => {
        clearFieldTimeout(field);
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
        });
    }, [clearFieldTimeout]);

    // Clear all errors
    const clearAllErrors = useCallback(() => {
        // Clear all timeouts
        Object.keys(timeoutRefs.current).forEach(field => {
            clearFieldTimeout(field);
        });
        
        setErrors({});
    }, [clearFieldTimeout]);

    return {
        errors,
        validateField,
        clearError,
        clearAllErrors,
        setImmediateErrors
    };
}
