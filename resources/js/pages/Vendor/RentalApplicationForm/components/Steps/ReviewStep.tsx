import { Briefcase, FileCheck, ShieldCheck, Store, User } from 'lucide-react';
import React, { useMemo } from 'react';
import { ANNUAL_GROSS_INCOME_OPTIONS } from './common/constants';
import { ReviewItem } from './common/SharedComponents';
import { formatCurrency } from './common/utils';
import SelectedStallDisplay from './SelectedStallDisplay';
import type { ReviewStepProps, Stall } from './types';

const ReviewStep: React.FC<ReviewStepProps> = ({ vendorData, stalls = [] }) => {
    // Find all selected stall objects
    const selectedStallObjects = useMemo(() => {
        const list =
            vendorData?.selectedStalls && vendorData.selectedStalls.length > 0
                ? vendorData.selectedStalls
                : vendorData?.selectedStall
                  ? [vendorData.selectedStall]
                  : [];

        return list
            .map((id) =>
                stalls.find(
                    (s) =>
                        s.stall_number === id ||
                        s.svg_cell_id === id ||
                        s.id.toString() === id ||
                        s.stall_number === `GYM-${id}` ||
                        `GYM-${s.stall_number}` === id,
                ),
            )
            .filter(Boolean) as Stall[];
    }, [vendorData?.selectedStalls, vendorData?.selectedStall, stalls]);

    const totalMonthlyRent = useMemo(() => {
        return selectedStallObjects.reduce(
            (sum, s) => sum + (Number(s.rental_rate) || 0),
            0,
        );
    }, [selectedStallObjects]);

    // Single stall fallback for backward compatibility
    const stallDetails = useMemo(() => {
        return selectedStallObjects[0] || null;
    }, [selectedStallObjects]);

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
            <div className="flex items-start gap-3 bg-white dark:bg-gray-800 p-4 sm:p-5 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-200/50 dark:border-blue-800/50 shadow-xs">
                    <FileCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white tracking-tight">
                        Review & Submit Application
                    </h2>
                    <p className="text-[11px] sm:text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        Please verify your personal information and selected
                        stall before final submission
                    </p>
                </div>
            </div>

            {/* Summary Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {/* Identity Card */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden">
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
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden">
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
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200/90 dark:border-gray-700/90 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden">
                <div className="px-3.5 sm:px-4 py-2.5 bg-slate-50/80 dark:bg-gray-900/60 border-b border-gray-200/80 dark:border-gray-700/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                            Selected Stall Details
                        </h3>
                    </div>
                    {selectedStallObjects.length > 1 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                            {selectedStallObjects.length} Stalls Selected
                        </span>
                    )}
                </div>
                <div className="p-3.5 sm:p-4 space-y-2.5">
                    {selectedStallObjects.length > 1 ? (
                        <>
                            <div className="space-y-2">
                                {selectedStallObjects.map((stall, idx) => (
                                    <div
                                        key={stall.id || idx}
                                        className="bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200/90 dark:border-emerald-800/60 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs text-xs font-bold">
                                                #{idx + 1}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100 truncate">
                                                        Stall {stall.stall_number}
                                                    </span>
                                                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                                                        Selected
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 capitalize">
                                                    {stall.establishment?.replace(/_/g, ' ')}
                                                </span>
                                            </div>
                                        </div>
                                        {stall.rental_rate !== undefined && (
                                            <div className="flex items-center gap-1.5 self-end sm:self-auto bg-white/80 dark:bg-gray-900/80 px-2.5 py-1 rounded-lg border border-emerald-200/80 dark:border-emerald-800/60">
                                                <span className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">
                                                    Monthly:
                                                </span>
                                                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                                    ₱{Number(stall.rental_rate).toLocaleString('en-PH', {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Combined Total Bar */}
                            <div className="mt-3 p-3 bg-blue-50/90 dark:bg-blue-950/40 rounded-xl border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-between">
                                <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                                    Total Combined Monthly Rent:
                                </span>
                                <span className="text-sm font-extrabold text-blue-700 dark:text-blue-300">
                                    ₱{totalMonthlyRent.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })} / mo
                                </span>
                            </div>
                        </>
                    ) : (
                        <SelectedStallDisplay
                            selectedStall={vendorData?.selectedStall}
                            stallDetails={stallDetails}
                        />
                    )}
                </div>
            </div>

            {/* Administrative Verification Notice */}
            <div className="bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200/90 dark:border-blue-800/60 rounded-xl p-3.5 sm:p-4 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                <div className="flex gap-3 items-start">
                    <div className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="text-xs leading-relaxed text-blue-900 dark:text-blue-200 font-medium">
                        <span className="font-bold block mb-0.5 text-blue-950 dark:text-blue-100">
                            Declaration & Administrative Review
                        </span>
                        By clicking{' '}
                        <strong className="font-semibold text-blue-950 dark:text-white">
                            "Submit Application"
                        </strong>
                        , you certify that all information provided is true and
                        accurate. Your application will undergo review and
                        verification by the Market Supervisor.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewStep;
