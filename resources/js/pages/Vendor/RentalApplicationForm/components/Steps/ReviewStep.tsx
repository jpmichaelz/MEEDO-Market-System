import { Briefcase, FileCheck, Phone, ShieldCheck, Store, User } from 'lucide-react';
import React, { useMemo } from 'react';
import { ANNUAL_GROSS_INCOME_OPTIONS } from './common/constants';
import { InfoIcon, ReviewItem } from './common/SharedComponents';
import { formatCurrency } from './common/utils';
import SelectedStallDisplay from './SelectedStallDisplay';
import type { ReviewStepProps } from './types';

const ReviewStep: React.FC<ReviewStepProps> = ({ vendorData, stalls = [] }) => {
    // Find matching stall object from list of stalls
    const stallDetails = useMemo(() => {
        if (!vendorData?.selectedStall) return null;
        return (
            stalls.find(
                (s) =>
                    s.stall_number === vendorData.selectedStall ||
                    s.svg_cell_id === vendorData.selectedStall ||
                    s.id.toString() === vendorData.selectedStall ||
                    s.stall_number === `GYM-${vendorData.selectedStall}` ||
                    `GYM-${s.stall_number}` === vendorData.selectedStall,
            ) || null
        );
    }, [vendorData?.selectedStall, stalls]);

    const incomeLabel = useMemo(() => {
        if (!vendorData?.annualGrossIncome) return '—';
        return (
            ANNUAL_GROSS_INCOME_OPTIONS.find(
                (opt) => opt.value === vendorData.annualGrossIncome,
            )?.label || formatCurrency(vendorData.annualGrossIncome)
        );
    }, [vendorData?.annualGrossIncome]);

    return (
        <div className="space-y-4">
            {/* Header Title */}
            <div className="flex items-start gap-3 bg-white dark:bg-gray-800 p-4 sm:p-5 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-xs">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-800/50 shadow-xs">
                    <FileCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white tracking-tight">
                        Review & Submit Application
                    </h2>
                    <p className="text-[11px] sm:text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        Please verify your personal information and selected stall before final submission
                    </p>
                </div>
            </div>

            {/* Summary Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {/* Identity Card */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-xs overflow-hidden">
                    <div className="px-3.5 sm:px-4 py-2.5 bg-slate-50/80 dark:bg-gray-900/60 border-b border-gray-200/80 dark:border-gray-700/80 flex items-center gap-2">
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                            Applicant Identity
                        </h3>
                    </div>
                    <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                        <ReviewItem
                            label="Full Name"
                            value={vendorData?.name}
                        />
                        <ReviewItem
                            label="Birthdate"
                            value={vendorData?.birthdate}
                        />
                        <ReviewItem
                            label="Civil Status"
                            value={vendorData?.civilStatus}
                        />
                        <div className="sm:col-span-2">
                            <ReviewItem
                                label="Home Address"
                                value={vendorData?.address}
                            />
                        </div>
                    </div>
                </div>

                {/* Occupation & Financial Details Card */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-xs overflow-hidden">
                    <div className="px-3.5 sm:px-4 py-2.5 bg-slate-50/80 dark:bg-gray-900/60 border-b border-gray-200/80 dark:border-gray-700/80 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                            Employment & Finances
                        </h3>
                    </div>
                    <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                        <ReviewItem
                            label="Occupation"
                            value={vendorData?.occupation}
                        />
                        <ReviewItem
                            label="Annual Gross Income"
                            value={incomeLabel}
                        />
                        <div className="sm:col-span-2">
                            <ReviewItem
                                label="Contact Number"
                                value={vendorData?.contact_number}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Stall Selection Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-xs overflow-hidden">
                <div className="px-3.5 sm:px-4 py-2.5 bg-slate-50/80 dark:bg-gray-900/60 border-b border-gray-200/80 dark:border-gray-700/80 flex items-center gap-2">
                    <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                        Selected Stall Details
                    </h3>
                </div>
                <div className="p-3.5 sm:p-4">
                    <SelectedStallDisplay
                        selectedStall={vendorData?.selectedStall}
                        stallDetails={stallDetails}
                    />
                </div>
            </div>

            {/* Administrative Verification Notice */}
            <div className="bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200/90 dark:border-blue-800/60 rounded-xl p-3.5 sm:p-4 shadow-xs">
                <div className="flex gap-3 items-start">
                    <div className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="text-xs leading-relaxed text-blue-900 dark:text-blue-200 font-medium">
                        <span className="font-bold block mb-0.5 text-blue-950 dark:text-blue-100">
                            Declaration & Administrative Review
                        </span>
                        By clicking <strong className="font-semibold text-blue-950 dark:text-white">"Submit Application"</strong>, you certify that all information provided is true and accurate. Your application will undergo review and verification by the Market Supervisor.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewStep;
