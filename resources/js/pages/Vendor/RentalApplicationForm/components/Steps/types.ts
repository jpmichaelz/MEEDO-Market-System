import type { RentalApplicationData, Stall } from '../../types';

export type { Stall };

export interface FormFieldProps {
    id: string;
    label: string;
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    type?: 'text' | 'date';
    readOnly?: boolean;
    className?: string;
}

export interface SelectFieldProps {
    id: string;
    label: string;
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    options: Array<{ value: string; label: string }>;
}

export interface ReviewItemProps {
    label: string;
    value: string | undefined;
}

export interface PersonalInfoStepProps {
    vendorData?: RentalApplicationData;
    onChange: (field: keyof RentalApplicationData, value: string) => void;
}

export interface StallSelectionStepProps {
    stalls: Stall[];
    selectedStall?: string;
    onStallSelect: (stallId: string) => void;
}

export interface ReviewStepProps {
    vendorData?: RentalApplicationData;
    stalls?: Stall[];
}

export interface SelectedStallDisplayProps {
    selectedStall?: string;
}
