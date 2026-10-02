import { Head } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';

import { saveFormProgress } from '../handlers/utils';
import type { RentalApplicationData, Section, Stall } from '../types';
import ApplicationSuccessMessage from './ApplicationSuccessMessage';
import HorizontalStepper from './HorizontalStepper';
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

            <div className="p-2 sm:p-4 md:p-6 pb-24 sm:pb-28 md:pb-36 bg-[#F1F5F9] dark:bg-[#0B0F17] min-h-screen text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div
                    className={`mx-auto space-y-3 sm:space-y-4 transition-all duration-300 ${currentStep === 1 ? 'max-w-[1600px]' : 'max-w-4xl'}`}
                >
                    <div className="space-y-3 sm:space-y-4">
                        {/* Header Banner */}
                        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-xl p-3.5 sm:p-5 border border-blue-500/30 relative overflow-hidden shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                            <div className="relative z-10 text-center">
                                <h1 className="text-base sm:text-xl font-bold tracking-tight text-white">
                                    Stall Rental Application
                                </h1>
                                <p className="text-[11px] sm:text-xs text-blue-100/90 mt-1">
                                    Select an available stall from the interactive map, then confirm and submit your application.
                                </p>
                            </div>
                        </div>

                        {/* Stepper */}
                        <div className="bg-white dark:bg-[#111622] rounded-xl p-2 sm:p-4 border border-slate-200/90 dark:border-slate-800 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                            <HorizontalStepper
                                currentStep={isSubmitted ? 2 : currentStep}
                                isSubmitted={isSubmitted}
                            />
                        </div>

                        {/* Form Body - Unwrapped & Direct */}
                        <div className="mt-1 sm:mt-2 flex flex-col">
                            <div className="flex-1 p-0 bg-transparent border-0">
                                <RentalApplicationDetails
                                    currentStep={currentStep}
                                    vendorData={formData}
                                    onInputChange={handleInputChange}
                                    stalls={stalls}
                                    sections={sections}
                                    onMapInteraction={handleMapInteraction}
                                    errors={errors}
                                />
                            </div>

                            {/* Navigation toolbar - Mobile optimized standalone bar */}
                            <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-2.5 sm:gap-3 mt-3 sm:mt-3.5 mb-4 sm:mb-6 p-3 sm:p-4 bg-white/90 dark:bg-[#111622] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] flex-shrink-0">
                                <div className="w-full sm:w-auto">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={onBackToList}
                                        className="flex items-center justify-center gap-2 w-full sm:w-auto text-xs sm:text-sm font-semibold border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer h-11 sm:h-10"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        <span>Back to List</span>
                                    </Button>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    {currentStep > 1 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={prevStep}
                                            disabled={isSubmitting}
                                            className="flex-1 sm:flex-none text-xs sm:text-sm font-semibold min-w-0 sm:min-w-[120px] border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer h-11 sm:h-10"
                                        >
                                            Back to Map
                                        </Button>
                                    )}

                                    {currentStep === 1 && (
                                        <Button
                                            type="button"
                                            onClick={nextStep}
                                            disabled={isSubmitting}
                                            className="flex-1 sm:flex-none text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white min-w-0 sm:min-w-[150px] cursor-pointer h-11 sm:h-10 disabled:opacity-50"
                                        >
                                            Next: Review & Confirm
                                        </Button>
                                    )}

                                    {currentStep === 2 && (
                                        <Button
                                            type="button"
                                            onClick={handleSubmit}
                                            disabled={
                                                isSubmitting || !isStepValid()
                                            }
                                            className="flex-1 sm:flex-none text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white min-w-0 sm:min-w-[160px] cursor-pointer h-11 sm:h-10 shadow-md"
                                        >
                                            {isSubmitting
                                                ? 'Submitting Application...'
                                                : 'Submit Application'}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
