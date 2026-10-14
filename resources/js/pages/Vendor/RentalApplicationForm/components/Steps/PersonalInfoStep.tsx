import { Briefcase, CheckCircle2, MapPin, User } from 'lucide-react';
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
    errors = {},
}) => {
    return (
        <div className="space-y-3.5 sm:space-y-4 animate-fadeIn">
            {/* Top Friendly Guidance Notice */}
            <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-xl p-3 sm:p-3.5 flex items-start gap-2.5 sm:gap-3 text-xs leading-relaxed text-blue-900 dark:text-blue-200 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                <CheckCircle2 className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                    <h4 className="font-bold text-xs sm:text-sm text-blue-950 dark:text-blue-300">
                        Personal & Contact Information
                    </h4>
                    <p className="mt-0.5 font-medium text-[11px] sm:text-xs text-blue-800/90 dark:text-blue-300/90">
                        Your details are pre-filled from your profile. Review or
                        update any details directly below before reviewing your
                        application.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
                {/* Column 1: Basic Identity */}
                <div className="bg-white dark:bg-[#111622] p-4 sm:p-5 pb-6 sm:pb-7 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] space-y-3.5 transition-shadow">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-blue-900 dark:text-blue-300">
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <span>1. Applicant Identity</span>
                    </div>

                    <FormField
                        id="name"
                        label="Full Name"
                        value={vendorData?.name || ''}
                        readOnly
                        className={READONLY_CLASSES}
                        error={errors.name}
                    />
                    <NativeSelectField
                        id="sex"
                        label="Sex"
                        value={vendorData?.sex || ''}
                        onChange={(value: string) => onChange('sex', value)}
                        placeholder="Select Sex"
                        options={SEX_OPTIONS}
                        error={errors.sex}
                    />
                    <FormField
                        id="birthdate"
                        label="Birthdate"
                        type="date"
                        value={vendorData?.birthdate || ''}
                        onChange={(value: string) =>
                            onChange('birthdate', value)
                        }
                        error={errors.birthdate}
                    />
                </div>

                {/* Column 2: Location & Residence */}
                <div className="bg-white dark:bg-[#111622] p-4 sm:p-5 pb-6 sm:pb-7 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] space-y-3.5 transition-shadow">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-indigo-900 dark:text-indigo-300">
                        <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>2. Address & Location</span>
                    </div>

                    <FormField
                        id="address"
                        label="Complete Address"
                        value={vendorData?.address || ''}
                        onChange={(value: string) => onChange('address', value)}
                        placeholder="House / Street / Barangay"
                        error={errors.address}
                    />
                    <FormField
                        id="residence"
                        label="City / Municipality"
                        value={vendorData?.residence || ''}
                        onChange={(value: string) =>
                            onChange('residence', value)
                        }
                        placeholder="City or Municipality"
                        error={errors.residence}
                    />
                    <SelectField
                        id="civilStatus"
                        label="Civil Status"
                        value={vendorData?.civilStatus || ''}
                        onChange={(value: string) =>
                            onChange('civilStatus', value)
                        }
                        options={CIVIL_STATUS_OPTIONS}
                        error={errors.civilStatus}
                    />
                </div>

                {/* Column 3: Professional & Financial */}
                <div className="bg-white dark:bg-[#111622] p-4 sm:p-5 pb-6 sm:pb-7 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-700 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] space-y-3.5 transition-shadow">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                        <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>3. Employment & Financial</span>
                    </div>

                    <FormField
                        id="occupation"
                        label="Occupation"
                        value={vendorData?.occupation || ''}
                        onChange={(value: string) =>
                            onChange('occupation', value)
                        }
                        placeholder="Current occupation"
                        error={errors.occupation}
                    />

                    <div className="space-y-1">
                        {(() => {
                            const isStandardIncome =
                                ANNUAL_GROSS_INCOME_OPTIONS.some(
                                    (opt) =>
                                        opt.value !== 'other' &&
                                        opt.value ===
                                            vendorData?.annualGrossIncome,
                                );
                            const isOtherIncome =
                                vendorData?.annualGrossIncome === 'other' ||
                                (!isStandardIncome &&
                                    Boolean(vendorData?.annualGrossIncome));

                            if (isOtherIncome) {
                                return (
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between">
                                            <label
                                                htmlFor="annualGrossIncome"
                                                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Annual Gross Income
                                            </label>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onChange(
                                                        'annualGrossIncome',
                                                        '',
                                                    )
                                                }
                                                className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                                                title="Switch back to options list"
                                            >
                                                Select from list
                                            </button>
                                        </div>
                                        <div className="relative mt-1">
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
                                                placeholder="Custom amount (e.g. 150,000)"
                                                className={`flex h-10 sm:h-9 w-full rounded-xl sm:rounded-lg border bg-background px-3 py-1 text-xs sm:text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 font-mono ${
                                                    errors.annualGrossIncome
                                                        ? '!border-rose-500 ring-2 !ring-rose-500/20 dark:!border-rose-500'
                                                        : 'border-slate-300 dark:border-slate-700'
                                                }`}
                                                autoFocus
                                            />
                                        </div>
                                        {errors.annualGrossIncome && (
                                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-0.5 duration-150">
                                                {errors.annualGrossIncome}
                                            </p>
                                        )}
                                    </div>
                                );
                            }

                            return (
                                <SelectField
                                    id="annualGrossIncome"
                                    label="Annual Gross Income"
                                    value={
                                        isStandardIncome
                                            ? vendorData?.annualGrossIncome
                                            : ''
                                    }
                                    onChange={(value: string) => {
                                        if (value === 'other') {
                                            onChange(
                                                'annualGrossIncome',
                                                'other',
                                            );
                                        } else {
                                            onChange(
                                                'annualGrossIncome',
                                                value,
                                            );
                                        }
                                    }}
                                    placeholder="Select Annual Gross Income"
                                    options={ANNUAL_GROSS_INCOME_OPTIONS}
                                    error={errors.annualGrossIncome}
                                />
                            );
                        })()}
                    </div>

                    <FormField
                        id="contact_number"
                        label="Contact Number"
                        value={vendorData?.contact_number || ''}
                        onChange={(value: string) =>
                            onChange('contact_number', value)
                        }
                        placeholder="09XXXXXXXXX"
                        error={errors.contact_number}
                    />
                </div>
            </div>
        </div>
    );
};

export default PersonalInfoStep;
