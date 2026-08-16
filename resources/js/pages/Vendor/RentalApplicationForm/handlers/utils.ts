import type { RentalApplicationData, SubmissionData } from '../types';

export const createInitialFormData = (
    vendorData?: RentalApplicationData,
): RentalApplicationData => {
    const savedData = localStorage.getItem('rental_form_data');
    if (savedData) {
        const parsedData = JSON.parse(savedData);
        // Clear any pre-selected stall to prevent auto-selection
        parsedData.selectedStall = '';
        return parsedData;
    }

    return {
        name: vendorData?.name || '',
        address: vendorData?.address || '',
        birthdate: vendorData?.birthdate || '',
        sex: vendorData?.sex || '',
        residence: vendorData?.residence || '',
        civilStatus: vendorData?.civilStatus || '',
        occupation: vendorData?.occupation || '',
        annualGrossIncome: vendorData?.annualGrossIncome || '',
        contact_number: vendorData?.contact_number || '',
        selectedStall: '', // Always start with no selection to prevent auto-selection
        hasInteractedWithMap: false,
        isConfirmed: 'false',
    };
};

export const getInitialStep = (): number => {
    const savedStep = localStorage.getItem('rental_form_step');
    const savedData = localStorage.getItem('rental_form_data');

    // Only restore the saved step if there's actual form data to restore
    // This prevents jumping to step 4 when starting a new application
    if (savedStep && savedData) {
        const step = parseInt(savedStep, 10);
        // Don't restore step 4 (processing/submit) as it should only be reached via explicit submission
        return step === 4 ? 1 : step;
    }
    return 1;
};

export const saveFormProgress = (
    step: number,
    data: RentalApplicationData,
    isSubmitted: boolean,
): void => {
    if (!isSubmitted) {
        // Don't save step 4 to localStorage as it should only be reached via explicit submission
        // This prevents the step from being restored incorrectly in new sessions
        const stepToSave = step === 4 ? 3 : step;
        localStorage.setItem('rental_form_step', stepToSave.toString());
        localStorage.setItem('rental_form_data', JSON.stringify(data));
    } else {
        // Clear localStorage when form is submitted to prevent step persistence
        localStorage.removeItem('rental_form_step');
        localStorage.removeItem('rental_form_data');
    }
};

export const validateStep = (
    step: number,
    formData: RentalApplicationData,
): boolean => {
    if (step === 1) {
        // Validation for Step 1: Personal Information
        const hasName = !!formData.name?.trim();
        const hasAddress = !!formData.address?.trim();
        const hasBirthdate = !!formData.birthdate?.trim();
        const hasSex =
            !!formData.sex?.trim() &&
            ['male', 'female'].includes(formData.sex.toLowerCase());
        const hasResidence = !!formData.residence?.trim();
        const hasCivilStatus = !!formData.civilStatus?.trim();
        const hasOccupation = !!formData.occupation?.trim();
        const hasContact = !!formData.contact_number?.trim();

        // Income validation: check if it's one of the options OR a numeric string
        const incomeValue = formData.annualGrossIncome || '';
        const isOption = ['below_200k', '200k_400k', 'above_400k'].includes(
            incomeValue,
        );
        const isNumeric =
            incomeValue.trim() !== '' &&
            !isNaN(Number(incomeValue.replace(/[^0-9.]/g, '')));
        const hasIncome = isOption || isNumeric;

        return !!(
            hasName &&
            hasAddress &&
            hasBirthdate &&
            hasSex &&
            hasResidence &&
            hasCivilStatus &&
            hasOccupation &&
            hasIncome &&
            hasContact &&
            formData.isConfirmed === 'true'
        );
    }
    if (step === 2) {
        const isValid = !!(
            formData.selectedStall?.trim() && formData.hasInteractedWithMap
        );
        console.log('Step 2 validation:', {
            selectedStall: formData.selectedStall,
            hasInteractedWithMap: formData.hasInteractedWithMap,
            selectedStallTrimmed: formData.selectedStall?.trim(),
            isValid,
        });
        return isValid;
    }
    return true;
};

export const prepareSubmissionData = (
    formData: RentalApplicationData,
): SubmissionData => {
    return {
        name: formData.name?.trim() || '',
        address: formData.address?.trim() || '',
        birthdate: formData.birthdate || '',
        sex: formData.sex || '',
        residence: formData.residence?.trim() || '',
        civilStatus: formData.civilStatus || '',
        occupation: formData.occupation?.trim() || '',
        annualGrossIncome: (() => {
            if (!formData.annualGrossIncome) return 0;

            // Map range values to representative numbers for backend
            switch (formData.annualGrossIncome) {
                case 'below_200k':
                    return 199999;
                case '200k_400k':
                    return 300000;
                case 'above_400k':
                    return 400001;
                default: {
                    // If it's not a range value, it's a custom numeric string
                    const numericValue = Number(
                        formData.annualGrossIncome.replace(/[^0-9.]/g, ''),
                    );
                    return isNaN(numericValue) ? 0 : numericValue;
                }
            }
        })(),
        contact_number: formData.contact_number?.trim() || '',
        selectedStall: formData.selectedStall?.trim() || '',
    };
};

export const resetFormData = (
    vendorData?: RentalApplicationData,
): RentalApplicationData => {
    // Clear localStorage to ensure fresh start for new applications
    localStorage.removeItem('rental_form_step');
    localStorage.removeItem('rental_form_data');

    return {
        name: vendorData?.name || '',
        address: vendorData?.address || '',
        birthdate: vendorData?.birthdate || '',
        sex: vendorData?.sex || '',
        residence: vendorData?.residence || '',
        civilStatus: vendorData?.civilStatus || '',
        occupation: vendorData?.occupation || '',
        annualGrossIncome: vendorData?.annualGrossIncome || '',
        contact_number: vendorData?.contact_number || '',
        selectedStall: '', // Always clear selection on reset
        hasInteractedWithMap: false,
        isConfirmed: 'false',
    };
};
