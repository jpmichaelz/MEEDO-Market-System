import { Head } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

import type { BreadcrumbItem } from '@/types';
import { saveFormProgress } from '../handlers/utils';
import type { RentalApplicationData, Stall } from '../types';
import HorizontalStepper from './HorizontalStepper';
import RentalApplicationDetails from './RentalApplicationDetails';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Rental Applications', href: '/vendor/rental-application' },
];

interface FormViewProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
    onBackToList: () => void;
    formState: {
        currentStep: number;
        isSubmitting: boolean;
        isSubmitted: boolean;
        formData: RentalApplicationData;
        nextStep: () => void;
        prevStep: () => void;
        isStepValid: () => boolean;
        handleInputChange: (
            field: keyof RentalApplicationData,
            value: string,
        ) => void;
        handleMapInteraction: () => void;
        handleSubmit: (e: React.FormEvent) => void;
        resetForm: () => void;
    };
}

export default function FormView({
    stalls,
    onBackToList,
    formState,
}: FormViewProps) {
    const {
        currentStep,
        isSubmitting,
        isSubmitted,
        formData,
        nextStep,
        prevStep,
        isStepValid,
        handleInputChange,
        handleMapInteraction,
        handleSubmit,
        resetForm,
    } = formState;

    useEffect(() => {
        saveFormProgress(currentStep, formData, isSubmitted);
    }, [currentStep, formData, isSubmitted]);

    // Show success content after submission
    if (isSubmitted) {
        return (
            <AppSidebarLayout breadcrumbs={breadcrumbs}>
                <Head title="Application Submitted" />

                <div className="p-3 sm:p-4 md:p-6 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-6 sm:p-8">
                            <div className="text-center py-6">
                                <div className="flex justify-center mb-6">
                                    <div className="bg-emerald-50/80 dark:bg-emerald-900/20 w-20 h-20 rounded-full flex items-center justify-center border border-emerald-200/50 dark:border-emerald-800/50 transition-colors duration-300">
                                        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                                    </div>
                                </div>

                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                                    Application Submitted Successfully
                                </h1>

                                <p className="text-gray-600 dark:text-gray-300 mb-8">
                                    Your rental application has been submitted
                                    and is now under review.
                                </p>

                                <div className="bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/50 dark:border-amber-800/50 rounded-lg p-4 mb-8 text-sm backdrop-blur-sm transition-colors duration-300">
                                    <div className="flex gap-2.5 items-start justify-center">
                                        <div className="text-amber-600 mt-0.5 text-lg">
                                            ⏳
                                        </div>
                                        <div className="text-amber-800 text-left">
                                            <p className="font-semibold">
                                                Waiting for Market Supervisor
                                                Approval
                                            </p>
                                            <p className="mt-1">
                                                The Market Supervisor will
                                                review your application and you
                                                will be notified once a decision
                                                has been made. This typically
                                                takes 3–5 business days.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-center gap-3">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            resetForm();
                                            onBackToList();
                                        }}
                                        disabled={isSubmitting}
                                    >
                                        Back to List
                                    </Button>
                                    <Button
                                        onClick={() =>
                                            (window.location.href =
                                                '/vendor/dashboard')
                                        }
                                        className="bg-blue-600 hover:bg-blue-700"
                                    >
                                        Go to Dashboard
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </AppSidebarLayout>
        );
    }

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Rental Application" />

            <div className="p-3 sm:p-4 md:p-6 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="max-w-6xl mx-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-4 sm:p-6">
                        {/* Header */}
                        <div className="border-b-2 border-blue-500 pb-3 mb-4">
                            <h1 className="text-lg text-center sm:text-xl font-bold text-blue-600">
                                Stall Rental Application
                            </h1>
                            <p className="text-xs text-blue-400 text-center mt-1">
                                Please provide your information and select a
                                stall to apply for a space.
                            </p>
                        </div>

                        {/* Stepper */}
                        <HorizontalStepper
                            currentStep={isSubmitted ? 5 : currentStep}
                            isSubmitted={isSubmitted}
                        />

                        {/* Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="mt-2 flex flex-col"
                        >
                            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg border flex-1 p-2">
                                <RentalApplicationDetails
                                    currentStep={currentStep}
                                    vendorData={formData}
                                    onInputChange={handleInputChange}
                                    stalls={stalls}
                                    onMapInteraction={handleMapInteraction}
                                />
                            </div>

                            {/* Navigation */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-4 pt-4 border-t flex-shrink-0">
                                <div className="w-full sm:w-auto">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={onBackToList}
                                        className="flex items-center gap-2 w-full sm:w-auto hover:bg-gray-400 hover:border-gray-400 transition-colors duration-200 cursor-pointer"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                        Back to List
                                    </Button>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    {currentStep > 1 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={prevStep}
                                            disabled={isSubmitting}
                                            size="sm"
                                            className="text-sm min-w-[140px] hover:bg-gray-100 hover:bg-gray-400 transition-colors duration-200 cursor-pointer"
                                        >
                                            Previous
                                        </Button>
                                    )}

                                    {currentStep < 3 ? (
                                        <Button
                                            type="button"
                                            onClick={nextStep}
                                            disabled={
                                                !isStepValid() || isSubmitting
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 min-w-[140px] hover:bg-blue-700 transition-colors duration-200 cursor-pointer"
                                            size="sm"
                                        >
                                            Next
                                        </Button>
                                    ) : currentStep === 3 ? (
                                        <Button
                                            type="submit"
                                            disabled={
                                                isSubmitting || !isStepValid()
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 min-w-[140px] hover:bg-blue-700 transition-colors duration-200 cursor-pointer"
                                            size="sm"
                                        >
                                            {isSubmitting
                                                ? 'Submitting...'
                                                : 'Submit Application'}
                                        </Button>
                                    ) : null}
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
