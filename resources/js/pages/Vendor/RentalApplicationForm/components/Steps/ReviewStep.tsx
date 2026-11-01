import { AlertCircle, Briefcase, FileCheck, ShieldCheck, Store, User } from 'lucide-react';
import React, { useMemo } from 'react';
import { ANNUAL_GROSS_INCOME_OPTIONS } from './common/constants';
import { ReviewItem } from './common/SharedComponents';
import { formatCurrency } from './common/utils';
import SelectedStallDisplay from './SelectedStallDisplay';
import type { ReviewStepProps, Stall } from './types';

const ReviewStep: React.FC<ReviewStepProps> = ({ vendorData, stalls = [] }) => {
    const selectedStalls = vendorData?.selectedStalls;
    const selectedStall = vendorData?.selectedStall;
    const annualGrossIncome = vendorData?.annualGrossIncome;

    // Find all selected stall objects
    const selectedStallObjects = useMemo(() => {
        const list =
            selectedStalls && selectedStalls.length > 0
                ? selectedStalls
                : selectedStall
                  ? [selectedStall]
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
    }, [selectedStalls, selectedStall, stalls]);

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
        if (!annualGrossIncome) return '—';
        return (
            ANNUAL_GROSS_INCOME_OPTIONS.find(
                (opt) => opt.value === annualGrossIncome,
            )?.label || formatCurrency(annualGrossIncome)
        );
    }, [annualGrossIncome]);

    return (
        <div className="space-y-4 max-w-4xl mx-auto pb-4">
            {/* Header Banner */}
            <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-4 sm:p-5 rounded-2xl shadow-md shadow-blue-500/15">
                <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="relative flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shrink-0 shadow-inner">
                        <FileCheck className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h2 className="text-base sm:text-lg font-black tracking-tight">
                            Review & Verify Application
                        </h2>
                        <p className="text-xs text-blue-100/90 mt-0.5 font-medium">
                            Double-check your information and chosen stall before final submission.
                        </p>
                    </div>
                </div>
            </div>

            {/* Information Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
                {/* Identity Card */}
                <div className="bg-white dark:bg-[#111622] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                            Applicant Identity
                        </h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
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
                        <ReviewItem
                            label="City / Municipality"
                            value={vendorData?.residence}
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
                <div className="bg-white dark:bg-[#111622] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                            <Briefcase className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                            Employment & Finances
                        </h3>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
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

            {/* Stall Selection Details Card */}
            <div className="bg-white dark:bg-[#111622] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow overflow-hidden">
                <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                            <Store className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                            Selected Stall Details
                        </h3>
                    </div>
                    {selectedStallObjects.length > 1 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-900/50">
                            {selectedStallObjects.length} Stalls Selected
                        </span>
                    )}
                </div>
                <div className="p-3.5 sm:p-4 space-y-3">
                    {selectedStallObjects.length > 1 ? (
                        <>
                            <div className="space-y-2">
                                {selectedStallObjects.map((stall, idx) => (
                                    <div
                                        key={stall.id || idx}
                                        className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs text-xs font-black">
                                                #{idx + 1}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs sm:text-sm font-black text-emerald-950 dark:text-emerald-100 truncate">
                                                        Stall {stall.stall_number}
                                                    </span>
                                                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                                                        Selected
                                                    </span>
                                                </div>
                                                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 capitalize font-medium">
                                                    {stall.establishment?.replace(/_/g, ' ')}
                                                </span>
                                            </div>
                                        </div>
                                        {stall.rental_rate !== undefined && (
                                            <div className="flex items-center gap-1.5 self-end sm:self-auto bg-white/90 dark:bg-gray-900/90 px-3 py-1.5 rounded-lg border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs">
                                                <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                                                    Monthly:
                                                </span>
                                                <span className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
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
                            <div className="p-3.5 bg-gradient-to-r from-blue-50/90 via-indigo-50/60 to-blue-50/90 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-blue-950/40 rounded-xl border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-between shadow-2xs">
                                <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                                    Total Combined Monthly Rent:
                                </span>
                                <span className="text-sm sm:text-base font-black text-blue-700 dark:text-blue-300">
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
            <div className="bg-gradient-to-r from-blue-50/80 via-slate-50 to-indigo-50/80 dark:from-blue-950/30 dark:via-slate-900/40 dark:to-indigo-950/30 border border-blue-200/70 dark:border-blue-800/50 rounded-2xl p-4 shadow-xs">
                <div className="flex gap-3.5 items-start">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 font-medium flex-1">
                        <span className="font-bold block text-slate-900 dark:text-white mb-0.5">
                            Declaration & Administrative Review
                        </span>
                        By clicking{' '}
                        <strong className="font-bold text-blue-600 dark:text-blue-400">
                            "Submit Application"
                        </strong>
                        , you certify that all information provided is true and accurate. Your application will be forwarded to the Market Supervisor for review and approval.
                    </div>
                </div>
            </div>

            {/* Security Deposit Requirement Notice */}
            <div className="bg-gradient-to-r from-amber-50/80 via-yellow-50/60 to-amber-50/80 dark:from-amber-950/30 dark:via-yellow-950/20 dark:to-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded-2xl p-4 shadow-xs">
                <div className="flex gap-3.5 items-start">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                        <AlertCircle className="w-5 h-5" />
                    </div>
                    <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 font-medium flex-1">
                        <span className="font-bold block text-slate-900 dark:text-white mb-0.5">
                            Post-Approval Security Deposit Requirement
                        </span>
                        Please note that upon application approval by the Market Supervisor, a refundable security deposit of{' '}
                        <strong className="font-bold text-amber-900 dark:text-amber-200">
                            ₱{totalMonthlyRent > 0 ? totalMonthlyRent.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '5,000.00'}
                        </strong>{' '}
                        (equivalent to one month's stall rent) must be settled at the Market Revenue Collector Office within the prescribed deadline before stall handover and occupancy.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReviewStep;
