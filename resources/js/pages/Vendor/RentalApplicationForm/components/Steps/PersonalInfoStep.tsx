import React from 'react';
import {
    CIVIL_STATUS_OPTIONS,
    READONLY_CLASSES,
    SEX_OPTIONS,
} from './common/constants';
import {
    FormField,
    NativeSelectField,
    SelectField,
} from './common/SharedComponents';
import type { PersonalInfoStepProps } from './types';

const PersonalInfoStep: React.FC<PersonalInfoStepProps> = ({
    vendorData,
    onChange,
}) => (
    <div className="bg-white/50 backdrop-blur-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 sm:gap-4">
            {/* Column 1: Basic Identity */}
            <div className="space-y-1.5 sm:space-y-3.5">
                <FormField
                    id="name"
                    label="Full name"
                    value={vendorData?.name || ''}
                    readOnly
                    className={READONLY_CLASSES}
                />
                <FormField
                    id="address"
                    label="Address"
                    value={vendorData?.address}
                    onChange={(value: string) => onChange('address', value)}
                    placeholder="Complete address"
                />
                <FormField
                    id="birthdate"
                    label="Birthdate"
                    type="date"
                    value={vendorData?.birthdate || ''}
                    onChange={(value: string) => onChange('birthdate', value)}
                />
            </div>

            {/* Column 2: Location & Status */}
            <div className="space-y-1.5 sm:space-y-3.5">
                <FormField
                    id="residence"
                    label="Residence"
                    value={vendorData?.residence || ''}
                    onChange={(value: string) => onChange('residence', value)}
                    placeholder="City / Municipality"
                />
                <SelectField
                    id="civilStatus"
                    label="Civil status"
                    value={vendorData?.civilStatus || ''}
                    onChange={(value: string) => onChange('civilStatus', value)}
                    options={CIVIL_STATUS_OPTIONS}
                />
                <FormField
                    id="occupation"
                    label="Occupation"
                    value={vendorData?.occupation || ''}
                    onChange={(value: string) => onChange('occupation', value)}
                    placeholder="Current occupation"
                />
            </div>

            {/* Column 3: Financial & Contact */}
            <div className="space-y-1.5 sm:space-y-3.5">
                <FormField
                    id="annualGrossIncome"
                    label="Annual gross income"
                    value={vendorData?.annualGrossIncome || ''}
                    onChange={(value: string) =>
                        onChange('annualGrossIncome', value)
                    }
                    placeholder="e.g. 180000"
                />
                <FormField
                    id="contact_number"
                    label="Contact number"
                    value={vendorData?.contact_number || ''}
                    onChange={(value: string) =>
                        onChange('contact_number', value)
                    }
                    placeholder="09XXXXXXXXX"
                />
                <NativeSelectField
                    id="sex"
                    label="Sex"
                    value={vendorData?.sex || ''}
                    onChange={(value: string) => onChange('sex', value)}
                    placeholder="Select Sex"
                    options={SEX_OPTIONS}
                />
            </div>
        </div>
    </div>
);

export default PersonalInfoStep;
