import { Head } from '@inertiajs/react';
import { ArrowLeft, ChevronRight, Store } from 'lucide-react';
import { useEffect, useMemo } from 'react';

import { Button } from '@/components/ui/button';

import { saveFormProgress } from '../handlers/utils';
import type { RentalApplicationData, Section, Stall } from '../types';
import ApplicationSuccessMessage from './ApplicationSuccessMessage';
import RentalApplicationDetails from './RentalApplicationDetails';

interface FormViewProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
    sections?: Section[];
    onBackToList: () => void;
    formState: {
        currentStep: number;
        isSubmitting: boolean;
        isSubmitted: boolean;
        formData: RentalApplicationData;
        errors?: Record<string, string>;
        nextStep: () => boolean | void;
        prevStep: () => void;
        isStepValid: () => boolean;
        handleInputChange: (
            field: keyof RentalApplicationData,
            value: string | string[],
        ) => void;
        handleMapInteraction: () => void;
        handleSubmit: (e: React.FormEvent) => void;
    };
}

export default function FormView({
    stalls,
    sections = [],
    onBackToList,
    formState,
}: FormViewProps) {
    const {
        currentStep,
        isSubmitting,
        isSubmitted,
        formData,
        errors = {},
        nextStep,
        prevStep,
        isStepValid,
        handleInputChange,
        handleMapInteraction,
        handleSubmit,
    } = formState;

    useEffect(() => {
        saveFormProgress(currentStep, formData, isSubmitted);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [currentStep, formData, isSubmitted]);

    // Compute selected stall count & label
    const selectedStallCount = useMemo(() => {
        if (formData?.selectedStalls && formData.selectedStalls.length > 0) {
            return formData.selectedStalls.length;
        }
        return formData?.selectedStall ? 1 : 0;
    }, [formData?.selectedStalls, formData?.selectedStall]);

    const hasSelectedStall = selectedStallCount > 0;

    const selectedStallLabel = useMemo(() => {
        if (!hasSelectedStall) return '';
        if (selectedStallCount === 1) {
            const id = formData?.selectedStall || formData?.selectedStalls?.[0];
            const stallObj = stalls.find(
                (s) =>
                    s.stall_number === id ||
                    s.svg_cell_id === id ||
                    s.id.toString() === id,
            );
            return stallObj?.stall_number
                ? `Stall ${stallObj.stall_number} chosen`
                : '1 Stall chosen';
        }
        return `${selectedStallCount} Stalls chosen`;
    }, [hasSelectedStall, selectedStallCount, formData, stalls]);

    // If submitted, show success state while redirect happens
    if (isSubmitted) {
        return (
            <>
                <Head title="Application Submitted Successfully!" />
                <ApplicationSuccessMessage />
            </>
        );
    }

    return (
        <>
            <Head title="Rental Application" />

            {/* Immersive Fullscreen Focus Mode on All Screen Sizes */}
            <div className="fixed inset-0 z-50 flex flex-col bg-slate-100 dark:bg-[#080C14] text-slate-900 dark:text-slate-100 transition-colors duration-300 overflow-hidden">
                {/* Top Brand Hairline Gradient */}
                <div className="absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 z-50" />

                {/* 1. Fully Floating Transparent Navigation & Progress Header for Step 2 */}
                {currentStep >= 2 && (
                    <header className="absolute top-2.5 sm:top-3 inset-x-2 sm:inset-x-4 z-40 pointer-events-none flex justify-center">
                        <div className="pointer-events-auto w-full max-w-7xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/80 rounded-2xl p-1.5 sm:p-2 shadow-lg shadow-black/5 flex items-center justify-between gap-2">
                            {/* Left: Back Button */}
                            <div className="flex items-center gap-2 shrink-0">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={onBackToList}
                                    className="h-8.5 px-2.5 sm:px-3 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer flex items-center gap-1.5 transition-all"
                                >
                                    <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                                    <span className="hidden sm:inline">Back to List</span>
                                </Button>
                            </div>

                            {/* Center: Modern Segmented Step Indicator Pill */}
                            <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
                                {[
                                    { n: 1, long: 'Choose Stall', short: 'Stall' },
                                    { n: 2, long: 'Application Details', short: 'Details' },
                                    { n: 3, long: 'Review & Submit', short: 'Review' },
                                ].map((s) => (
                                    <div
                                        key={s.n}
                                        className={
                                            s.n === currentStep
                                                ? 'px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/30'
                                                : 'px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 text-slate-500 dark:text-slate-400'
                                        }
                                    >
                                        <span
                                            className={
                                                s.n === currentStep
                                                    ? 'w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black bg-white/25 text-white'
                                                    : 'w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                            }
                                        >
                                            {s.n}
                                        </span>
                                        <span className="hidden sm:inline">{s.long}</span>
                                        <span className="sm:hidden">{s.short}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Right: Ready Indicator (review step only) */}
                            <div className="flex items-center gap-2 shrink-0 min-w-8">
                                {currentStep === 3 && (
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/90 dark:border-emerald-800/70 text-xs font-black text-emerald-700 dark:text-emerald-300">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                        <span className="hidden sm:inline">Ready for Submission</span>
                                        <span className="sm:hidden">Ready</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>
                )}

                {/* 2. Fullscreen Edge-to-Edge Central Content Area */}
                {currentStep === 1 ? (
                    /* Step 1: True Fullscreen Edge-to-Edge Market Map with Unified Header HUD */
                    <div className="absolute inset-0 w-full h-full overflow-hidden">
                        <RentalApplicationDetails
                            currentStep={currentStep}
                            vendorData={formData}
                            onInputChange={handleInputChange}
                            stalls={stalls}
                            sections={sections}
                            onMapInteraction={handleMapInteraction}
                            errors={errors}
                            onBackToList={onBackToList}
                            selectedStallLabel={selectedStallLabel}
                            hasSelectedStall={hasSelectedStall}
                        />
                    </div>
                ) : (
                    /* Step 2: Scrollable Confirmation Content under floating header */
                    <div className="absolute inset-0 w-full h-full overflow-y-auto pt-16 sm:pt-20 pb-20 sm:pb-24 px-3 sm:px-6">
                        <div className="max-w-4xl mx-auto space-y-4">
                            <RentalApplicationDetails
                                currentStep={currentStep}
                                vendorData={formData}
                                onInputChange={handleInputChange}
                                stalls={stalls}
                                sections={sections}
                                onMapInteraction={handleMapInteraction}
                                errors={errors}
                                onBackToList={onBackToList}
                                selectedStallLabel={selectedStallLabel}
                                hasSelectedStall={hasSelectedStall}
                            />
                        </div>
                    </div>
                )}

                {/* 3. Fully Floating Bottom Action Toolbar with Safe-Area Clearance */}
                <footer className="absolute bottom-0 inset-x-0 z-40 pointer-events-none p-3 sm:p-4 pb-[calc(0.85rem+env(safe-area-inset-bottom,0px))] sm:pb-4 flex items-center justify-between gap-3">
                    {/* Left: Status or Back to Map */}
                    <div className="pointer-events-auto flex items-center gap-2 min-w-0">
                        {currentStep === 1 ? (
                            !hasSelectedStall ? (
                                <div className="flex items-center gap-1.5 px-3.5 py-2 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/70 dark:border-slate-800/70 rounded-xl shadow-md">
                                    <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
                                        Tap an available stall to choose
                                    </span>
                                </div>
                            ) : null
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={prevStep}
                                disabled={isSubmitting}
                                className="h-11 sm:h-10 px-3.5 sm:px-4 text-xs sm:text-sm font-bold rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shadow-md"
                            >
                                <ArrowLeft className="w-4 h-4 mr-1.5" />
                                <span>{currentStep === 2 ? 'Back to Map' : 'Back to Details'}</span>
                            </Button>
                        )}
                    </div>

                    {/* Right: Primary Step Action */}
                    <div className="pointer-events-auto flex items-center gap-2 shrink-0">
                        {currentStep === 1 && (
                            <Button
                                type="button"
                                onClick={nextStep}
                                disabled={isSubmitting || !hasSelectedStall}
                                className="h-11 sm:h-10 px-5 sm:px-6 text-xs sm:text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-lg shadow-blue-500/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all flex items-center gap-1.5"
                            >
                                <span>Next: Details</span>
                                <ChevronRight className="w-4 h-4 ml-0.5" />
                            </Button>
                        )}

                        {currentStep === 2 && (
                            <Button
                                type="button"
                                onClick={nextStep}
                                disabled={isSubmitting}
                                className="h-11 sm:h-10 px-5 sm:px-6 text-xs sm:text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-lg shadow-blue-500/30 cursor-pointer disabled:opacity-50 active:scale-[0.98] transition-all flex items-center gap-1.5"
                            >
                                <span>Next: Review</span>
                                <ChevronRight className="w-4 h-4 ml-0.5" />
                            </Button>
                        )}

                        {currentStep === 3 && (
                            <Button
                                type="button"
                                onClick={handleSubmit}
                                disabled={isSubmitting || !isStepValid()}
                                className="h-11 sm:h-10 px-6 sm:px-7 text-xs sm:text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-lg shadow-blue-500/30 cursor-pointer disabled:opacity-50 active:scale-[0.98] transition-all"
                            >
                                {isSubmitting
                                    ? 'Submitting Application...'
                                    : 'Submit Application ✓'}
                            </Button>
                        )}
                    </div>
                </footer>
            </div>
        </>
    );
}
