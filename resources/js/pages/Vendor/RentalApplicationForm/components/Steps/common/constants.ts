export const CIVIL_STATUS_OPTIONS = [
    { value: 'single', label: 'Single' },
    { value: 'married', label: 'Married' },
    { value: 'widowed', label: 'Widowed' },
    { value: 'separated', label: 'Separated' },
];

export const SEX_OPTIONS = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
];

export const ANNUAL_GROSS_INCOME_OPTIONS = [
    { value: 'below_200k', label: 'Below ₱200,000' },
    { value: '200k_400k', label: '₱200,000 - ₱400,000' },
    { value: 'above_400k', label: '₱400,000 and Above' },
    { value: 'other', label: 'Other' },
];

export const INPUT_BASE_CLASSES = 'mt-0.5 h-6 sm:h-8 text-xs sm:text-sm';
export const READONLY_CLASSES = `${INPUT_BASE_CLASSES} bg-muted/40`;
