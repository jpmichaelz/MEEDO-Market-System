import React, { useState } from 'react';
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
import { Button } from '@/components/ui/button';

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
            <div className="space-y-4 animate-fadeIn">
                <div className="bg-blue-50/55 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl p-3.5 flex gap-3 text-xs leading-relaxed text-blue-800 dark:text-blue-300 shadow-2xs">
                    <CheckCircle2 className="w-5 h-5 text-blue-605 dark:text-blue-550 shrink-0 mt-0.5" />
                    <div>
                        <h4 className="font-bold text-sm text-blue-900 dark:text-blue-400">
                            Confirm Your Personal Details
                        </h4>
                        <p className="mt-0.5 font-medium">
                            Please review the information below pre-populated from your profile. If they are correct, check the confirmation box to proceed.
                        </p>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700/80 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-gray-700/60 pb-3">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                            <User className="w-4.5 h-4.5 text-blue-600 animate-pulse" /> Profile Summary
                        </h3>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setIsEditing(true)}
                            className="h-8 text-xs font-semibold text-blue-650 hover:text-blue-700 dark:text-blue-400 cursor-pointer flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 hover:bg-slate-50 dark:hover:bg-slate-700"
                        >
                            <Edit2 className="w-3.5 h-3.5" /> Edit Details
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {/* Identity */}
                        <div className="space-y-3 bg-slate-50/50 dark:bg-slate-900/30 p-3.5 rounded-xl border border-slate-100 dark:border-gray-750">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-slate-400" /> Identity
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div>
                                    <span className="block text-slate-400 dark:text-slate-500 font-medium">Full Name</span>
                                    <strong className="text-slate-850 dark:text-white font-bold">{vendorData?.name || 'N/A'}</strong>
                                </div>
                                <div>
                                    <span className="block text-slate-400 dark:text-slate-500 font-medium">Sex</span>
                                    <strong className="text-slate-850 dark:text-white font-bold capitalize">{getSexLabel(vendorData?.sex)}</strong>
                                </div>
                                <div>
                                    <span className="block text-slate-400 dark:text-slate-500 font-medium">Birthdate</span>
                                    <strong className="text-slate-850 dark:text-white font-bold">{formatDate(vendorData?.birthdate)}</strong>
                                </div>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="space-y-3 bg-slate-50/50 dark:bg-slate-900/30 p-3.5 rounded-xl border border-slate-100 dark:border-gray-750">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Address & Residence
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div>
                                    <span className="block text-slate-400 dark:text-slate-500 font-medium">Complete Address</span>
                                    <strong className="text-slate-850 dark:text-white font-bold">{vendorData?.address || 'N/A'}</strong>
                                </div>
                                <div>
                                    <span className="block text-slate-400 dark:text-slate-500 font-medium">City / Residence</span>
                                    <strong className="text-slate-850 dark:text-white font-bold">{vendorData?.residence || 'N/A'}</strong>
                                </div>
                            </div>
                        </div>

                        {/* Professional & Contact */}
                        <div className="space-y-3 bg-slate-50/50 dark:bg-slate-900/30 p-3.5 rounded-xl border border-slate-100 dark:border-gray-750">
                            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                <Briefcase className="w-3.5 h-3.5 text-slate-400" /> Professional & Contact
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="block text-slate-400 dark:text-slate-500 font-medium">Civil Status</span>
                                        <strong className="text-slate-850 dark:text-white font-bold capitalize">{getCivilStatusLabel(vendorData?.civilStatus)}</strong>
                                    </div>
                                    <div>
                                        <span className="block text-slate-400 dark:text-slate-500 font-medium">Contact Number</span>
                                        <strong className="text-slate-850 dark:text-white font-bold">{vendorData?.contact_number || 'N/A'}</strong>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <span className="block text-slate-400 dark:text-slate-500 font-medium">Occupation</span>
                                        <strong className="text-slate-850 dark:text-white font-bold capitalize">{vendorData?.occupation || 'N/A'}</strong>
                                    </div>
                                    <div>
                                        <span className="block text-slate-400 dark:text-slate-500 font-medium">Annual Income</span>
                                        <strong className="text-slate-850 dark:text-white font-bold">{getIncomeLabel(vendorData?.annualGrossIncome)}</strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Confirmation Checkbox */}
                    <div className="border-t border-slate-100 dark:border-gray-700/60 pt-4 flex items-start gap-3">
                        <input
                            id="confirmDetails"
                            type="checkbox"
                            checked={vendorData?.isConfirmed === 'true'}
                            onChange={(e) => onChange('isConfirmed', e.target.checked ? 'true' : 'false')}
                            className="h-5 w-5 rounded-md border-slate-350 dark:border-slate-700 text-blue-650 focus:ring-blue-600 cursor-pointer mt-0.5"
                        />
                        <label
                            htmlFor="confirmDetails"
                            className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-gray-300 cursor-pointer leading-tight select-none"
                        >
                            I confirm that my personal and contact details listed above are correct and up-to-date.
                        </label>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white/50 backdrop-blur-sm space-y-4 animate-fadeIn">
            {hasCoreDetails && (
                <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                        Edit Profile Information
                    </h3>
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                            setIsEditing(false);
                            // Auto-confirm if they cancel edits after details exist
                            onChange('isConfirmed', 'true');
                        }}
                        className="h-8 text-xs font-semibold text-slate-600 hover:text-slate-800 dark:text-slate-400 cursor-pointer border border-slate-200 dark:border-slate-700 rounded-lg px-2.5"
                    >
                        Cancel
                    </Button>
                </div>
            )}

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
                                                className="text-[10px] text-blue-650 dark:text-blue-400 hover:underline font-medium flex items-center gap-1"
                                                title="Switch back to options list"
                                            >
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

            {/* Editing Save & Confirm Button */}
            <div className="pt-3 mt-2 border-t border-slate-100 dark:border-gray-800 flex justify-end gap-2.5">
                {hasCoreDetails && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            setIsEditing(false);
                            // Auto-confirm
                            onChange('isConfirmed', 'true');
                        }}
                        className="h-9 text-xs font-semibold cursor-pointer"
                    >
                        Discard Changes
                    </Button>
                )}
                <Button
                    type="button"
                    onClick={() => {
                        setIsEditing(false);
                        // Mark confirmed when saving changes
                        onChange('isConfirmed', 'true');
                    }}
                    className="h-9 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 rounded-lg shadow-xs cursor-pointer"
                >
                    Confirm & Save Details
                </Button>
            </div>
        </div>
    );
};

export default PersonalInfoStep;
