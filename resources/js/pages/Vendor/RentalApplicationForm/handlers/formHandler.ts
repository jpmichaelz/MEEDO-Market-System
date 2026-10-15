import { useState } from 'react';
import { toast } from 'sonner';
import type { RentalApplicationData } from '../types';
import { ApiHandler } from './api';
import { 
    createInitialFormData, 
    getInitialStep, 
    prepareSubmissionData, 
    resetFormData, 
    validateStep,
    validateStepWithErrors
} from './utils';

export function useRentalApplicationForm(vendorData?: RentalApplicationData) {
    const [currentStep, setCurrentStep] = useState(() => getInitialStep());
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState<RentalApplicationData>(() =>
        createInitialFormData(vendorData),
    );

    const nextStep = () => {
        if (currentStep < 3) {
            // Validate the current step
            const validation = validateStepWithErrors(currentStep, formData);
            if (!validation.isValid) {
                setErrors(validation.errors);
                const firstError = Object.values(validation.errors)[0];
                if (firstError) {
                    toast.error('Incomplete Details', {
                        description: firstError,
                    });
                }
                return false;
            }
            setErrors({});
            setCurrentStep(currentStep + 1);
            return true;
        }
        return true;
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setErrors({});
            setCurrentStep(currentStep - 1);
        }
    };

    const isStepValid = () => {
        return validateStep(currentStep, formData);
    };

    const handleInputChange = (
        field: keyof RentalApplicationData,
        value: string | string[],
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
        if (field === 'selectedStalls' && errors.selectedStall) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next.selectedStall;
                return next;
            });
        }
    };

    const handleMapInteraction = () => {
        setFormData((prev) => ({ ...prev, hasInteractedWithMap: true }));
        if (errors.selectedStall) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next.selectedStall;
                return next;
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Only allow submission from step 3 (Review & Confirm)
        if (currentStep !== 3) {
            console.error('Submission attempted from invalid step:', currentStep);
            return;
        }
        
        if (!isStepValid()) {
            console.error('Form validation failed on step 3');
            return;
        }

        setIsSubmitting(true);

        try {
            const submissionData = prepareSubmissionData(formData);
            const isSessionValid = await ApiHandler.refreshSession();
            
            if (!isSessionValid) {
                console.error('Session validation failed');
                setIsSubmitting(false);
                return; // Stay on step 3, don't change step
            }

            const success = await ApiHandler.submitApplication(submissionData);
            
            if (success) {
                // Set submitted flag for form state management
                setIsSubmitted(true);
            } else {
                console.error('API submission failed');
                setIsSubmitting(false);
                // Stay on step 3 for retry
            }
        } catch (error) {
            console.error('Submission error:', error);
            setIsSubmitting(false);
            // Stay on step 3 for retry
        }
    };

    const resetForm = () => {
        setCurrentStep(1);
        setFormData(resetFormData(vendorData));
        setIsSubmitted(false);
        setIsSubmitting(false);
    };

    return {
        currentStep,
        isSubmitting,
        isSubmitted,
        formData,
        errors,
        setErrors,
        nextStep,
        prevStep,
        isStepValid,
        handleInputChange,
        handleMapInteraction,
        handleSubmit,
        resetForm,
    };
}
