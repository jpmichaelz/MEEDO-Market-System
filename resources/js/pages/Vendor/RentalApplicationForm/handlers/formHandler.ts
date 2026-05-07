import { useState } from 'react';
import type { RentalApplicationData } from '../types';
import { ApiHandler } from './api';
import { 
    createInitialFormData, 
    getInitialStep, 
    prepareSubmissionData, 
    resetFormData, 
    validateStep 
} from './utils';

export function useRentalApplicationForm(vendorData?: RentalApplicationData) {
    const [currentStep, setCurrentStep] = useState(() => getInitialStep());
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [formData, setFormData] = useState<RentalApplicationData>(() =>
        createInitialFormData(vendorData),
    );

    const nextStep = () => {
        if (currentStep < 3) { // Only allow moving from step 1→2 or 2→3
            setCurrentStep(currentStep + 1);
        }
    };
    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const isStepValid = () => {
        return validateStep(currentStep, formData);
    };

    const handleInputChange = (field: keyof RentalApplicationData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleMapInteraction = () => {
        setFormData((prev) => ({ ...prev, hasInteractedWithMap: true }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Only allow submission from step 3 (Review Details)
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
            // Simulate processing
            await new Promise((resolve) => setTimeout(resolve, 2000));

            const submissionData = prepareSubmissionData(formData);
            const isSessionValid = await ApiHandler.refreshSession();
            
            if (!isSessionValid) {
                console.error('Session validation failed');
                setIsSubmitting(false);
                return; // Stay on step 3, don't change step
            }

            const success = await ApiHandler.submitApplication(submissionData);
            
            if (success) {
                // Only move to step 4 AFTER successful submission
                setCurrentStep(4);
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
        nextStep,
        prevStep,
        isStepValid,
        handleInputChange,
        handleMapInteraction,
        handleSubmit,
        resetForm,
    };
}
