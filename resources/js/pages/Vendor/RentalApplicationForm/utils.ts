import type { RentalApplicationData, SubmissionData } from './types';

export const createInitialFormData = (vendorData?: RentalApplicationData): RentalApplicationData => {
    const savedData = localStorage.getItem('rental_form_data');
    if (savedData) return JSON.parse(savedData);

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
        selectedStall: vendorData?.selectedStall || '',
    };
};

export const getInitialStep = (): number => {
    const savedStep = localStorage.getItem('rental_form_step');
    if (savedStep) return parseInt(savedStep, 10);
    return 1;
};

export const saveFormProgress = (step: number, data: RentalApplicationData, isSubmitted: boolean): void => {
    if (!isSubmitted) {
        localStorage.setItem('rental_form_step', step.toString());
        localStorage.setItem('rental_form_data', JSON.stringify(data));
    }
};

export const validateStep = (step: number, formData: RentalApplicationData): boolean => {
    if (step === 1) {
        return !!(
            formData.name?.trim() &&
            formData.address?.trim() &&
            formData.birthdate &&
            formData.birthdate.trim() &&
            formData.sex?.trim() &&
            ['male', 'female'].includes(formData.sex.toLowerCase()) &&
            formData.residence?.trim() &&
            formData.civilStatus?.trim() &&
            formData.occupation?.trim() &&
            formData.annualGrossIncome &&
            !isNaN(Number(formData.annualGrossIncome)) &&
            formData.contact_number?.trim()
        );
    }
    if (step === 2) {
        return !!formData.selectedStall?.trim();
    }
    return true;
};

export const prepareSubmissionData = (formData: RentalApplicationData): SubmissionData => {
    return {
        name: formData.name?.trim() || '',
        address: formData.address?.trim() || '',
        birthdate: formData.birthdate || '',
        sex: formData.sex || '',
        residence: formData.residence?.trim() || '',
        civilStatus: formData.civilStatus || '',
        occupation: formData.occupation?.trim() || '',
        annualGrossIncome: formData.annualGrossIncome
            ? Number(formData.annualGrossIncome.replace(/[^0-9.]/g, ''))
            : null,
        contact_number: formData.contact_number?.trim() || '',
        selectedStall: formData.selectedStall?.trim() || '',
    };
};

export const resetFormData = (vendorData?: RentalApplicationData): RentalApplicationData => {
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
        selectedStall: vendorData?.selectedStall || '',
    };
};

export const refreshSession = async (): Promise<boolean> => {
    try {
        const refreshResponse = await fetch('/vendor/rental-application/debug', {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
        });

        if (!refreshResponse.ok) {
            throw new Error('Session refresh failed');
        }

        const refreshData = await refreshResponse.json();
        return refreshData.authenticated;
    } catch {
        return false;
    }
};
