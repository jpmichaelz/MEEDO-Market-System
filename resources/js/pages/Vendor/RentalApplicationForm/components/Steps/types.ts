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
    error?: string;
}

export interface SelectFieldProps {
    id: string;
    label: string;
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    options: Array<{ value: string; label: string }>;
    error?: string;
}

export interface ReviewItemProps {
    label: string;
    value: string | undefined;
}

export interface PersonalInfoStepProps {
    vendorData?: RentalApplicationData;
    onChange: (field: keyof RentalApplicationData, value: string) => void;
    errors?: Record<string, string>;
}

export interface StallSelectionStepProps {
    stalls: Stall[];
    sections?: Array<{ section_id: number; section_name: string; description?: string }>;
    selectedStall?: string;
    selectedStalls?: string[];
    onStallSelect: (stallId: string) => void;
    onStallsChange?: (stallIds: string[]) => void;
    onMapInteraction?: () => void;
    validationError?: string;
}

export interface ReviewStepProps {
    vendorData?: RentalApplicationData;
    stalls?: Stall[];
}

export interface SelectedStallDisplayProps {
    selectedStall?: string;
    selectedStalls?: string[];
}
