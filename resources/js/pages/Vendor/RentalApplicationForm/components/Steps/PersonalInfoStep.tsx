import {
    Briefcase,
    CheckCircle2,
    HelpCircle,
    ShieldCheck,
} from 'lucide-react';
import React from 'react';
import {
    ANNUAL_GROSS_INCOME_OPTIONS,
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
    // Check if any legacy/walk-in registration fields are missing
    const hasMissingAddress = !vendorData?.address?.trim();
    const hasMissingBirthdate = !vendorData?.birthdate?.trim();
    const hasMissingSex = !vendorData?.sex?.trim();
    const hasMissingFallbackFields =
        hasMissingAddress || hasMissingBirthdate || hasMissingSex;

    return (
        <div className="space-y-5 sm:space-y-6 animate-fadeIn max-w-2xl mx-auto">
            {/* Top Friendly Guidance Notice & Account Profile Linkage */}
            <div className="bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-blue-50/90 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        <CheckCircle2 className="w-4.5 h-4.5" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="font-bold text-sm sm:text-base text-blue-950 dark:text-blue-100">
                            Employment & Financial Information
                        </h4>
                        <p className="text-xs sm:text-sm text-blue-800/90 dark:text-blue-300/90 leading-relaxed">
                            Your personal and contact details from registration
                            are already saved to your profile. Please provide
                            your employment and financial details below. You can
                            review all details in the next step before
                            submitting.
                        </p>
                    </div>
                </div>

                {/* Account Summary Chip */}
                {vendorData?.name && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-blue-200/60 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-200 font-medium">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-white/80 dark:bg-slate-900/80 rounded-lg border border-blue-200/60 dark:border-blue-900/50 shadow-2xs font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            <span>{vendorData.name}</span>
                        </span>
                        {vendorData?.contact_number && (
                            <span className="px-2.5 py-1 bg-white/70 dark:bg-slate-900/70 rounded-lg border border-blue-200/50 dark:border-blue-900/40 font-mono text-[11px] sm:text-xs">
                                📞 {vendorData.contact_number}
                            </span>
                        )}
                        <span className="text-[11px] text-blue-700/80 dark:text-blue-300/80 italic ml-auto">
                            Full details in Step 3 (Review)
                        </span>
                    </div>
                )}
            </div>

            {/* Main Card: Employment & Financial Information */}
            <div className="bg-white dark:bg-[#111622] p-5 sm:p-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-md sm:shadow-[0_4px_20px_rgba(0,0,0,0.06)] space-y-6 transition-shadow">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800/80">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Briefcase className="w-4.5 h-4.5" />
                    </div>
                    <div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                            Employment & Finances
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Required for municipal market stall eligibility and
                            contract records.
                        </p>
                    </div>
                </div>

                <div className="space-y-5">
                    {/* Occupation Input */}
                    <div className="space-y-1.5">
                        <FormField
                            id="occupation"
                            label="Current Occupation / Business"
                            value={vendorData?.occupation || ''}
                            onChange={(value: string) =>
                                onChange('occupation', value)
                            }
                            placeholder="e.g. Retailer, Fruit Vendor, Merchant"
                            error={errors.occupation}
                        />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Pre-filled from registration. You can edit this for
                            this rental application.
                        </p>
                    </div>

                    {/* Annual Gross Income Selector / Custom Amount */}
                    <div className="space-y-1.5">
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
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between">
                                            <label
                                                htmlFor="annualGrossIncome"
                                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300"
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
                                                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                                                title="Switch back to preset income tiers"
                                            >
                                                Select from list
                                            </button>
                                        </div>
                                        <div className="relative mt-1">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm sm:text-base font-bold text-slate-400 pointer-events-none">
                                                ₱
                                            </span>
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
                                                className={`flex h-11 sm:h-12 w-full rounded-xl border bg-background pl-8 pr-3.5 py-2 text-sm sm:text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 font-mono ${
                                                    errors.annualGrossIncome
                                                        ? '!border-rose-500 ring-2 !ring-rose-500/20 dark:!border-rose-500'
                                                        : 'border-slate-300 dark:border-slate-700'
                                                }`}
                                                autoFocus
                                            />
                                        </div>
                                        {errors.annualGrossIncome && (
                                            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-0.5 duration-150">
                                                {errors.annualGrossIncome}
                                            </p>
                                        )}
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                            Enter your approximate gross annual
                                            revenue.
                                        </p>
                                    </div>
                                );
                            }

                            return (
                                <div className="space-y-1.5">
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
                                        placeholder="Select Annual Gross Income Tier"
                                        options={ANNUAL_GROSS_INCOME_OPTIONS}
                                        error={errors.annualGrossIncome}
                                    />
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Choose an income tier or select "Other"
                                        for a custom amount.
                                    </p>
                                </div>
                            );
                        })()}
                    </div>
                </div>
            </div>

            {/* Fallback Section: Only shown if critical profile fields were missing in the user's account */}
            {hasMissingFallbackFields && (
                <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 p-5 sm:p-7 rounded-2xl shadow-sm space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200">
                        <HelpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                        <div>
                            <h4 className="text-sm font-bold">
                                Additional Missing Profile Details
                            </h4>
                            <p className="text-xs text-amber-800/80 dark:text-amber-300/80">
                                Your account profile is missing the following
                                required information. Please provide them to
                                proceed:
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {hasMissingAddress && (
                            <div className="md:col-span-2">
                                <FormField
                                    id="address"
                                    label="Complete Address"
                                    value={vendorData?.address || ''}
                                    onChange={(value: string) =>
                                        onChange('address', value)
                                    }
                                    placeholder="House / Street / Barangay"
                                    error={errors.address}
                                />
                            </div>
                        )}

                        {hasMissingBirthdate && (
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
                        )}

                        {hasMissingSex && (
                            <NativeSelectField
                                id="sex"
                                label="Sex"
                                value={vendorData?.sex || ''}
                                onChange={(value: string) =>
                                    onChange('sex', value)
                                }
                                placeholder="Select Sex"
                                options={SEX_OPTIONS}
                                error={errors.sex}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PersonalInfoStep;
