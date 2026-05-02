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
        if (currentStep < 4) setCurrentStep(currentStep + 1);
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
        if (!isStepValid()) return;

        setIsSubmitting(true);
        setCurrentStep(4);

        // Simulate processing
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const submissionData = prepareSubmissionData(formData);
        const isSessionValid = await ApiHandler.refreshSession();
        
        if (!isSessionValid) {
            setIsSubmitting(false);
            setCurrentStep(3);
            return;
        }

        const success = await ApiHandler.submitApplication(submissionData);
        
        if (success) {
            setIsSubmitted(true);
        } else {
            setIsSubmitting(false);
            setCurrentStep(3);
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
