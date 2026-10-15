import type { RentalApplicationData, Stall, SubmissionData } from '../types';

export const createInitialFormData = (
    vendorData?: RentalApplicationData,
): RentalApplicationData => {
    const savedData = localStorage.getItem('rental_form_data');
    if (savedData) {
        const parsedData = JSON.parse(savedData);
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
        selectedStalls: [],
        hasInteractedWithMap: false,
        isConfirmed: 'false',
    };
};

export const getInitialStep = (): number => {
    const savedStep = localStorage.getItem('rental_form_step');
    const savedData = localStorage.getItem('rental_form_data');
    
    // Only restore the saved step if there's actual form data to restore
    if (savedStep && savedData) {
        const step = parseInt(savedStep, 10);
        return step > 3 ? 1 : step;
    }
    return 1;
};

export const saveFormProgress = (
    step: number,
    data: RentalApplicationData,
    isSubmitted: boolean,
): void => {
    if (!isSubmitted) {
        const stepToSave = step > 3 ? 3 : step;
        localStorage.setItem('rental_form_step', stepToSave.toString());
        localStorage.setItem('rental_form_data', JSON.stringify(data));
    } else {
        localStorage.removeItem('rental_form_step');
        localStorage.removeItem('rental_form_data');
    }
};

export const validateStepWithErrors = (
    step: number,
    formData: RentalApplicationData,
): { isValid: boolean; errors: Record<string, string> } => {
    const errors: Record<string, string> = {};

    // Step 1: Stall Selection on Interactive Map
    if (step === 1) {
        const hasSelection =
            (formData.selectedStalls && formData.selectedStalls.length > 0) ||
            Boolean(formData.selectedStall?.trim());
        if (!hasSelection) {
            errors.selectedStall =
                'Please select at least one available stall on the map to proceed.';
        }
    } else if (step === 2 || step === 3) {
        // Step 2: Application Details, Step 3: Review (re-validates details)
        if (!formData.name?.trim()) {
            errors.name = 'Full name is required';
        }
        if (!formData.contact_number?.trim()) {
            errors.contact_number = 'Contact number is required';
        } else {
            const cleanedContact = formData.contact_number.replace(/\D/g, '');
            if (cleanedContact.length < 10 || cleanedContact.length > 13) {
                errors.contact_number = 'Please enter a valid contact number (e.g. 09XXXXXXXXX)';
            }
        }
        if (!formData.residence?.trim()) {
            errors.residence = 'City / Municipality is required';
        }
        if (!formData.civilStatus?.trim()) {
            errors.civilStatus = 'Civil status is required';
        }
        if (
            formData.annualGrossIncome === undefined ||
            formData.annualGrossIncome === null ||
            (typeof formData.annualGrossIncome === 'string' &&
                !formData.annualGrossIncome.trim())
        ) {
            errors.annualGrossIncome = 'Annual gross income is required';
        }
        if (!formData.address?.trim()) {
            errors.address = 'Complete address is required';
        }
        if (!formData.birthdate?.trim()) {
            errors.birthdate = 'Birthdate is required';
        }
        if (!formData.sex?.trim()) {
            errors.sex = 'Sex is required';
        }
        if (!formData.occupation?.trim()) {
            errors.occupation = 'Occupation is required';
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validateStep = (
    step: number,
    formData: RentalApplicationData,
): boolean => {
    return validateStepWithErrors(step, formData).isValid;
};

export const prepareSubmissionData = (
    formData: RentalApplicationData,
): SubmissionData => {
    const selectedStallsList =
        formData.selectedStalls && formData.selectedStalls.length > 0
            ? formData.selectedStalls
            : formData.selectedStall?.trim()
              ? [formData.selectedStall.trim()]
              : [];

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
        selectedStall: selectedStallsList[0] || formData.selectedStall?.trim() || '',
        selectedStalls: selectedStallsList,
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
        selectedStalls: [],
        hasInteractedWithMap: false,
        isConfirmed: 'false',
    };
};

export const isStallInList = (
    stall: Stall | undefined,
    cellId: string,
    list: string[] | undefined,
): boolean => {
    if (!list || list.length === 0) return false;
    const clean = (val?: string | number | null) =>
        String(val ?? '').trim().toLowerCase();
    const cellIdClean = clean(cellId);

    return list.some((item) => {
        const itemClean = clean(item);
        if (!itemClean) return false;

        if (itemClean === cellIdClean) return true;

        if (stall) {
            const stallNumClean = clean(stall.stall_number);
            const svgCellClean = clean(stall.svg_cell_id);
            const idClean = clean(stall.id);

            if (itemClean === stallNumClean) return true;
            if (itemClean === svgCellClean) return true;
            if (itemClean === idClean) return true;

            const unformat = (s: string) => s.replace(/[^a-z0-9]/g, '');
            if (unformat(itemClean) && unformat(itemClean) === unformat(stallNumClean)) return true;
            if (unformat(itemClean) && unformat(itemClean) === unformat(svgCellClean)) return true;

            const extractDigits = (s: string) => {
                const m = s.match(/\d+/g);
                return m ? m[m.length - 1] : '';
            };
            const itemDigits = extractDigits(itemClean);
            const stallDigits = extractDigits(stallNumClean);
            if (itemDigits && stallDigits && itemDigits === stallDigits && /^\d+$/.test(itemClean)) {
                return true;
            }
        }

        return false;
    });
};
