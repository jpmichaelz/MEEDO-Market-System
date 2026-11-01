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

export const INPUT_BASE_CLASSES =
    'mt-1.5 h-11 sm:h-12 text-sm sm:text-base rounded-xl border-slate-300 dark:border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 px-3.5 py-2.5 transition-all shadow-xs';
export const READONLY_CLASSES = `${INPUT_BASE_CLASSES} bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-medium cursor-not-allowed`;
