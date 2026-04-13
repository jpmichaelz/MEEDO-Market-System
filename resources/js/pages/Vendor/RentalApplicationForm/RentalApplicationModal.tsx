import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import rentalApplication from '@/routes/vendor/rental-application';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import HorizontalStepper from './HorizontalStepper';
import RentalApplicationDetails from './RentalApplicationDetails';
import type {
    PageProps,
    RentalApplicationData,
    RentalApplicationModalProps,
} from './types';
import {
    createInitialFormData,
    getInitialStep,
    prepareSubmissionData,
    refreshSession,
    resetFormData,
    saveFormProgress,
    validateStep,
} from './utils';

export default function RentalApplicationModal({
    isOpen,
    onClose,
    vendorData,
    stalls,
}: RentalApplicationModalProps) {
    const page = usePage<PageProps>();
    const [currentStep, setCurrentStep] = useState(() => getInitialStep());

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const [formData, setFormData] = useState<RentalApplicationData>(() =>
        createInitialFormData(vendorData),
    );

    useEffect(() => {
        saveFormProgress(currentStep, formData, isSubmitted);
    }, [currentStep, formData, isSubmitted]);

    useEffect(() => {
        if (!isOpen && !isSubmitted) {
            setTimeout(() => {
                setCurrentStep(1);
                setFormData(resetFormData(vendorData));
            }, 0);
        }
    }, [isOpen, isSubmitted, vendorData]);

    const nextStep = () => {
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const isStepValid = () => {
        return validateStep(currentStep, formData);
    };

    const handleInputChange = (
        field: keyof RentalApplicationData,
        value: string,
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isStepValid()) return;

        // Check if user is authenticated
        if (!page.props.auth?.user) {
            toast.error('Authentication Required', {
                description:
                    'Your session has expired. Please refresh the page and log in again.',
                duration: 6000,
            });
            return;
        }

        setIsSubmitting(true);

        setCurrentStep(4);

        await new Promise((resolve) => setTimeout(resolve, 2000));

        const submissionData = prepareSubmissionData(formData);

        const isSessionValid = await refreshSession();
        if (!isSessionValid) {
            toast.error('Session Expired', {
                description:
                    'Your session has expired. Please refresh the page and log in again.',
                duration: 6000,
            });
            setIsSubmitting(false);
            setCurrentStep(3);
            return;
        }

        axios
            .post(rentalApplication.store().url, submissionData, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                withCredentials: true,
            })
            .then(() => {
                setIsSubmitted(true);
                toast.success('Application Submitted Successfully!', {
                    description:
                        'Your rental application has been submitted and is now under review.',
                    duration: 5000,
                });
            })
            .catch((error) => {
                setIsSubmitting(false);
                setCurrentStep(3);

                let errorMessage = 'Please check the highlighted fields.';
                if (axios.isAxiosError(error)) {
                    if (error.response?.status === 401) {
                        errorMessage =
                            'Your session has expired. Please refresh the page and try again.';
                    } else if (error.response?.status === 419) {
                        errorMessage =
                            'Session expired (CSRF mismatch). Please refresh the page and try again.';
                    } else if (error.response?.data?.message) {
                        errorMessage = error.response.data.message;
                    }
                } else if (error instanceof Error) {
                    errorMessage = error.message;
                }

                toast.error('Unable to submit application', {
                    description: errorMessage,
                    duration: 6000,
                });
            })
            .finally(() => {
                setIsSubmitting(false);
            });
    };

    const handleClose = () => {
        if (!isSubmitting) {
            onClose();
        }
    };

    // Show success content instead of form after submission
    if (isSubmitted) {
        return (
            <Dialog open={isOpen} onOpenChange={handleClose}>
                <DialogContent className="max-w-5xl">
                    <DialogHeader>
                        <DialogTitle className="text-center">
                            Application Submitted Successfully
                        </DialogTitle>
                        <DialogDescription className="text-center">
                            Your rental application has been submitted and is
                            now under review.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="text-center py-6">
                        <div className="flex justify-center mb-6">
                            <div className="bg-emerald-50/80 dark:bg-emerald-900/20 w-20 h-20 rounded-full flex items-center justify-center border border-emerald-200/50 dark:border-emerald-800/50 transition-colors duration-300">
                                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                            </div>
                        </div>

                        <div className="bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/50 dark:border-amber-800/50 rounded-lg p-4 mb-6 text-sm backdrop-blur-sm transition-colors duration-300">
                            <div className="flex gap-2.5 items-start justify-center">
                                <div className="text-amber-600 mt-0.5 text-lg">
                                    ⏳
                                </div>
                                <div className="text-amber-800 text-left">
                                    <p className="font-semibold">
                                        Waiting for Market Supervisor Approval
                                    </p>
                                    <p className="mt-1">
                                        The Market Supervisor will review your
                                        application and you will be notified
                                        once a decision has been made. This
                                        typically takes 3–5 business days.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-center gap-3">
                            <Button
                                variant="outline"
                                onClick={handleClose}
                                disabled={isSubmitting}
                            >
                                Close
                            </Button>
                            <Button
                                onClick={() =>
                                    router.visit(route('vendor.dashboard'))
                                }
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                Go to Dashboard
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="border-b-2 border-blue-500">
                    <DialogTitle className="text-xl text-center sm:text-2xl font-bold text-blue-600 ">
                        Stall Rental Application
                    </DialogTitle>
                    <DialogDescription className="text-sm text-blue-400 text-center">
                        Please provide your information and select a stall to
                        apply for a space.
                    </DialogDescription>
                </DialogHeader>

                <div className="">
                    <HorizontalStepper
                        currentStep={isSubmitted ? 5 : currentStep}
                        isSubmitted={isSubmitted}
                    />

                    <form onSubmit={handleSubmit} className="mt-2">
                        <div className="bg-white rounded-lg border">
                            <RentalApplicationDetails
                                currentStep={currentStep}
                                vendorData={formData}
                                onInputChange={handleInputChange}
                                stalls={stalls}
                            />
                        </div>

                        <div className="flex justify-between items-center mt-4 pt-4 border-t">
                            <div>
                                {currentStep > 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={prevStep}
                                        disabled={isSubmitting}
                                        size="sm"
                                        className="text-sm"
                                    >
                                        Previous
                                    </Button>
                                )}
                            </div>
                            <div>
                                {currentStep < 3 ? (
                                    <Button
                                        type="button"
                                        onClick={nextStep}
                                        disabled={
                                            !isStepValid() || isSubmitting
                                        }
                                        className="bg-blue-600 hover:bg-blue-700 min-w-[110px] cursor-pointer"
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
                                        className="bg-blue-600 hover:bg-blue-700 min-w-[150px]"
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
            </DialogContent>
        </Dialog>
    );
}
