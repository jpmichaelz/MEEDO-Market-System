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
                <div className="relative">
                    {(() => {
                        const isStandardIncome =
                            ANNUAL_GROSS_INCOME_OPTIONS.some(
                                (opt) =>
                                    opt.value !== 'other' &&
                                    opt.value === vendorData?.annualGrossIncome,
                            );
                        const isOtherIncome =
                            vendorData?.annualGrossIncome === 'other' ||
                            (!isStandardIncome &&
                                Boolean(vendorData?.annualGrossIncome));

                        if (isOtherIncome) {
                            return (
                                <div>
                                    <div className="flex items-center justify-between">
                                        <label
                                            htmlFor="annualGrossIncome"
                                            className="text-xs font-medium"
                                        >
                                            Annual gross income
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onChange(
                                                    'annualGrossIncome',
                                                    '',
                                                )
                                            }
                                            className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-medium flex items-center gap-1"
                                            title="Switch back to options list"
                                        >
                                            <svg
                                                className="w-3 h-3"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M4 6h16M4 12h16M4 18h16"
                                                />
                                            </svg>
                                            Select from list
                                        </button>
                                    </div>
                                    <div className="relative mt-0.5">
                                        <input
                                            id="annualGrossIncome"
                                            type="text"
                                            value={
                                                vendorData?.annualGrossIncome ===
                                                'other'
                                                    ? ''
                                                    : vendorData?.annualGrossIncome
                                                      ? Number(
                                                            vendorData.annualGrossIncome.replace(
                                                                /[^0-9]/g,
                                                                '',
                                                            ),
                                                        ).toLocaleString(
                                                            'en-US',
                                                        )
                                                      : ''
                                            }
                                            onChange={(e) => {
                                                const rawDigits =
                                                    e.target.value.replace(
                                                        /[^0-9]/g,
                                                        '',
                                                    );
                                                if (!rawDigits) {
                                                    onChange(
                                                        'annualGrossIncome',
                                                        'other',
                                                    );
                                                } else {
                                                    const formatted =
                                                        Number(
                                                            rawDigits,
                                                        ).toLocaleString(
                                                            'en-US',
                                                        );
                                                    onChange(
                                                        'annualGrossIncome',
                                                        formatted,
                                                    );
                                                }
                                            }}
                                            placeholder="Enter custom amount (e.g. 5,000)"
                                            className="flex h-6 sm:h-8 w-full rounded-md border border-input bg-background px-3 py-1 pr-7 text-xs sm:text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                            autoFocus
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onChange(
                                                    'annualGrossIncome',
                                                    '',
                                                )
                                            }
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                            title="Reset to dropdown"
                                        >
                                            <svg
                                                className="w-3.5 h-3.5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M6 18L18 6M6 6l12 12"
                                                />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <SelectField
                                id="annualGrossIncome"
                                label="Annual gross income"
                                value={
                                    isStandardIncome
                                        ? vendorData?.annualGrossIncome
                                        : ''
                                }
                                onChange={(value: string) => {
                                    if (value === 'other') {
                                        onChange('annualGrossIncome', 'other');
                                    } else {
                                        onChange('annualGrossIncome', value);
                                    }
                                }}
                                placeholder="Select Annual Gross Income"
                                options={ANNUAL_GROSS_INCOME_OPTIONS}
                            />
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
