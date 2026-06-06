import React from 'react';
import {
    ANNUAL_GROSS_INCOME_OPTIONS,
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
                <div className="relative group">
                    <SelectField
                        id="annualGrossIncome"
                        label="Annual gross income"
                        value={
                            ANNUAL_GROSS_INCOME_OPTIONS.some(
                                (opt) =>
                                    opt.value === vendorData?.annualGrossIncome,
                            )
                                ? vendorData?.annualGrossIncome
                                : vendorData?.annualGrossIncome
                                  ? 'other'
                                  : ''
                        }
                        onChange={(value: string) => {
                            onChange('annualGrossIncome', value);
                        }}
                        placeholder="Select or type Other"
                        options={ANNUAL_GROSS_INCOME_OPTIONS}
                    />
                    {(() => {
                        const selectValue = ANNUAL_GROSS_INCOME_OPTIONS.some(
                            (opt) =>
                                opt.value === vendorData?.annualGrossIncome,
                        )
                            ? vendorData?.annualGrossIncome
                            : vendorData?.annualGrossIncome
                              ? 'other'
                              : '';

                        const showCustomField = selectValue === 'other';

                        return (
                            showCustomField && (
                                <div className="mt-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <FormField
                                        id="annualGrossIncomeCustom"
                                        label="Specify Income (if other)"
                                        value={
                                            ANNUAL_GROSS_INCOME_OPTIONS.some(
                                                (opt) =>
                                                    opt.value ===
                                                    vendorData?.annualGrossIncome,
                                            )
                                                ? ''
                                                : vendorData?.annualGrossIncome ===
                                                    'other'
                                                  ? ''
                                                  : vendorData?.annualGrossIncome
                                        }
                                        onChange={(value: string) =>
                                            onChange('annualGrossIncome', value)
                                        }
                                        placeholder="Enter custom amount"
                                    />
                                </div>
                            )
                        );
                    })()}
                </div>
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
