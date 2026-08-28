import { 
    User, 
    MapPin, 
    Briefcase, 
    Calendar, 
    Phone, 
    Edit2, 
    Check, 
    Coins, 
    Heart, 
    CheckCircle2 
} from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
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
}) => {
    // Check if we have pre-populated details already
    const hasCoreDetails = !!(
        vendorData?.address && 
        vendorData?.civilStatus && 
        vendorData?.occupation && 
        vendorData?.contact_number
    );

    // Default to edit mode if core details are missing
    const [isEditing, setIsEditing] = useState(!hasCoreDetails);

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return 'Not set';
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return dateStr;
            return d.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    };

    const getSexLabel = (val?: string) => {
        if (!val) return 'Not set';
        const found = SEX_OPTIONS.find(o => o.value.toLowerCase() === val.toLowerCase());
        return found ? found.label : val;
    };

    const getCivilStatusLabel = (val?: string) => {
        if (!val) return 'Not set';
        const found = CIVIL_STATUS_OPTIONS.find(o => o.value.toLowerCase() === val.toLowerCase());
        return found ? found.label : val;
    };

    const getIncomeLabel = (val?: string) => {
        if (!val) return 'Not set';
        const found = ANNUAL_GROSS_INCOME_OPTIONS.find(o => o.value === val);
        return found ? found.label : `₱${val}`;
    };

    if (!isEditing) {
        return (
            <div className="space-y-3.5 sm:space-y-4 animate-fadeIn">
                <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-xl p-3 sm:p-3.5 flex items-start gap-2.5 sm:gap-3 text-xs leading-relaxed text-blue-900 dark:text-blue-200 shadow-2xs">
                    <CheckCircle2 className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-bold text-xs sm:text-sm text-blue-950 dark:text-blue-300">
                            Confirm Your Personal Details
                        </h4>
                        <p className="mt-0.5 font-medium text-[11px] sm:text-xs text-blue-800/90 dark:text-blue-300/90">
                            Please review the information below pre-populated from your profile. If details are correct, check the confirmation box below to proceed.
                        </p>
                    </div>
                </div>

                <div className="bg-white dark:bg-[#111622] border border-slate-200/90 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-xs space-y-3.5 sm:space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 gap-2">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span>Profile Summary</span>
                        </h3>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsEditing(true)}
                            className="h-8 sm:h-8.5 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/60 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl px-3 cursor-pointer gap-1.5 shrink-0"
                        >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                        {/* Identity */}
                        <div className="space-y-2.5 bg-slate-50/70 dark:bg-slate-900/40 p-3 sm:p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                <span>Applicant Identity</span>
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div>
                                    <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Full Name</span>
                                    <strong className="text-slate-900 dark:text-white font-bold text-xs sm:text-sm">{vendorData?.name || 'N/A'}</strong>
                                </div>
                                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                                    <div>
                                        <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Sex</span>
                                        <strong className="text-slate-900 dark:text-white font-bold capitalize">{getSexLabel(vendorData?.sex)}</strong>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Birthdate</span>
                                        <strong className="text-slate-900 dark:text-white font-bold">{formatDate(vendorData?.birthdate)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="space-y-2.5 bg-slate-50/70 dark:bg-slate-900/40 p-3 sm:p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>Address & Location</span>
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div>
                                    <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Complete Address</span>
                                    <strong className="text-slate-900 dark:text-white font-bold text-xs sm:text-sm">{vendorData?.address || 'N/A'}</strong>
                                </div>
                                <div className="pt-1 border-t border-slate-100 dark:border-slate-800/60">
                                    <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">City / Residence</span>
                                    <strong className="text-slate-900 dark:text-white font-bold">{vendorData?.residence || 'N/A'}</strong>
                                </div>
                            </div>
                        </div>

                        {/* Professional & Contact */}
                        <div className="space-y-2.5 bg-slate-50/70 dark:bg-slate-900/40 p-3 sm:p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Occupation & Financial</span>
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Civil Status</span>
                                        <strong className="text-slate-900 dark:text-white font-bold capitalize">{getCivilStatusLabel(vendorData?.civilStatus)}</strong>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Contact Number</span>
                                        <strong className="text-slate-900 dark:text-white font-bold font-mono">{vendorData?.contact_number || 'N/A'}</strong>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/60">
                                    <div>
                                        <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Occupation</span>
                                        <strong className="text-slate-900 dark:text-white font-bold capitalize">{vendorData?.occupation || 'N/A'}</strong>
                                    </div>
                                    <div>
                                        <span className="block text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500">Annual Income</span>
                                        <strong className="text-slate-900 dark:text-white font-bold">{getIncomeLabel(vendorData?.annualGrossIncome)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Confirmation Checkbox - Large touchable container */}
                    <label
                        htmlFor="confirmDetails"
                        className={`block rounded-xl border p-3 sm:p-3.5 transition-all cursor-pointer select-none ${
                            vendorData?.isConfirmed === 'true'
                                ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800/80 shadow-2xs'
                                : 'bg-slate-50/60 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 hover:bg-slate-100/70'
                        }`}
                    >
                        <div className="flex items-start gap-3">
                            <input
                                id="confirmDetails"
                                type="checkbox"
                                checked={vendorData?.isConfirmed === 'true'}
                                onChange={(e) =>
                                    onChange('isConfirmed', e.target.checked ? 'true' : 'false')
                                }
                                className="h-5 w-5 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 cursor-pointer mt-0.5 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white block leading-tight">
                                    I confirm that my personal and contact details listed above are correct.
                                </span>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                                    Check this box to proceed to stall selection.
                                </span>
                            </div>
                        </div>
                    </label>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 animate-fadeIn">
            {hasCoreDetails && (
                <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
                    <div>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            Edit Profile Information
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Update your details for this rental application.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            setIsEditing(false);
                            onChange('isConfirmed', 'true');
                        }}
                        className="h-8 text-xs font-semibold text-slate-600 hover:text-slate-800 dark:text-slate-400 cursor-pointer border border-slate-300 dark:border-slate-700 rounded-lg px-3"
                    >
                        Cancel
                    </Button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
                {/* Column 1: Basic Identity */}
                <div className="bg-white dark:bg-[#111622] p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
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
                    />
                    <NativeSelectField
                        id="sex"
                        label="Sex"
                        value={vendorData?.sex || ''}
                        onChange={(value: string) => onChange('sex', value)}
                        placeholder="Select Sex"
                        options={SEX_OPTIONS}
                    />
                    <FormField
                        id="birthdate"
                        label="Birthdate"
                        type="date"
                        value={vendorData?.birthdate || ''}
                        onChange={(value: string) => onChange('birthdate', value)}
                    />
                </div>

                {/* Column 2: Location & Residence */}
                <div className="bg-white dark:bg-[#111622] p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-indigo-900 dark:text-indigo-300">
                        <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>2. Address & Location</span>
                    </div>

                    <FormField
                        id="address"
                        label="Complete Address"
                        value={vendorData?.address}
                        onChange={(value: string) => onChange('address', value)}
                        placeholder="House / Street / Barangay"
                    />
                    <FormField
                        id="residence"
                        label="City / Municipality"
                        value={vendorData?.residence || ''}
                        onChange={(value: string) => onChange('residence', value)}
                        placeholder="City or Municipality"
                    />
                    <SelectField
                        id="civilStatus"
                        label="Civil Status"
                        value={vendorData?.civilStatus || ''}
                        onChange={(value: string) => onChange('civilStatus', value)}
                        options={CIVIL_STATUS_OPTIONS}
                    />
                </div>

                {/* Column 3: Professional & Financial */}
                <div className="bg-white dark:bg-[#111622] p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-emerald-900 dark:text-emerald-300">
                        <Briefcase className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>3. Employment & Financial</span>
                    </div>

                    <FormField
                        id="occupation"
                        label="Occupation"
                        value={vendorData?.occupation || ''}
                        onChange={(value: string) => onChange('occupation', value)}
                        placeholder="Current occupation"
                    />

                    <div className="space-y-1">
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
                                                className="flex h-10 sm:h-9 w-full rounded-xl sm:rounded-lg border border-slate-300 dark:border-slate-700 bg-background px-3 py-1 text-xs sm:text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 font-mono"
                                                autoFocus
                                            />
                                        </div>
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
                        label="Contact Number"
                        value={vendorData?.contact_number || ''}
                        onChange={(value: string) =>
                            onChange('contact_number', value)
                        }
                        placeholder="09XXXXXXXXX"
                    />
                </div>
            </div>

            {/* Editing Save & Confirm Button */}
            <div className="pt-3 mt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row justify-end gap-2.5">
                {hasCoreDetails && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            setIsEditing(false);
                            onChange('isConfirmed', 'true');
                        }}
                        className="h-10 sm:h-9 text-xs sm:text-sm font-semibold cursor-pointer w-full sm:w-auto rounded-xl border-slate-300 dark:border-slate-700"
                    >
                        Discard Changes
                    </Button>
                )}
                <Button
                    type="button"
                    onClick={() => {
                        setIsEditing(false);
                        onChange('isConfirmed', 'true');
                    }}
                    className="h-10 sm:h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-5 rounded-xl shadow-xs cursor-pointer w-full sm:w-auto"
                >
                    Confirm & Save Details
                </Button>
            </div>
        </div>
    );
};

export default PersonalInfoStep;
