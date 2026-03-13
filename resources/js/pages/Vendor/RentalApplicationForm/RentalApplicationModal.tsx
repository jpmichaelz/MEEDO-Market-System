import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import rentalApplication from '@/routes/vendor/rental-application';
import { router } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import HorizontalStepper from './HorizontalStepper';
import RentalApplicationDetails from './RentalApplicationDetails';

interface Stall {
    id: string;
    name: string;
    status: 'available' | 'occupied';
    stall_number: string;
    establishment: 'terminal' | 'public_market' | 'public_gymnasium';
    rental_rate: number;
}

interface RentalApplicationData {
    name: string;
    address: string;
    birthdate: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: string;
    contact_number: string;
    selectedStall: string;
}

interface RentalApplicationModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendorData?: RentalApplicationData;
    stalls: Stall[];
}

export default function RentalApplicationModal({
    isOpen,
    onClose,
    vendorData,
    stalls,
}: RentalApplicationModalProps) {
    const [currentStep, setCurrentStep] = useState(() => {
        const savedStep = localStorage.getItem('rental_form_step');
        if (savedStep) return parseInt(savedStep, 10);
        return 1;
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const [formData, setFormData] = useState<RentalApplicationData>(() => {
        const savedData = localStorage.getItem('rental_form_data');
        if (savedData) return JSON.parse(savedData);

        return {
            name: vendorData?.name || '',
            address: vendorData?.address || '',
            birthdate: vendorData?.birthdate || '',
            sex: vendorData?.sex || '',
            residence: vendorData?.residence || '',
            civilStatus: vendorData?.civilStatus || '',
            occupation: vendorData?.occupation || '',
            annualGrossIncome: vendorData?.annualGrossIncome || '',
            contact_number: vendorData?.contact_number || '',
            selectedStall: vendorData?.selectedStall || '',
        };
    });

    // Save progress to local storage whenever step or form data changes
    useEffect(() => {
        if (!isSubmitted) {
            localStorage.setItem('rental_form_step', currentStep.toString());
            localStorage.setItem('rental_form_data', JSON.stringify(formData));
        }
    }, [currentStep, formData, isSubmitted]);

    // Reset form when modal closes
    useEffect(() => {
        if (!isOpen) {
            // Don't reset if submitted successfully, let them see the success state
            if (!isSubmitted) {
                setTimeout(() => {
                    setCurrentStep(1);
                    setFormData({
                        name: vendorData?.name || '',
                        address: vendorData?.address || '',
                        birthdate: vendorData?.birthdate || '',
                        sex: vendorData?.sex || '',
                        residence: vendorData?.residence || '',
                        civilStatus: vendorData?.civilStatus || '',
                        occupation: vendorData?.occupation || '',
                        annualGrossIncome: vendorData?.annualGrossIncome || '',
                        contact_number: vendorData?.contact_number || '',
                        selectedStall: vendorData?.selectedStall || '',
                    });
                }, 0);
            }
        }
    }, [isOpen, isSubmitted, vendorData]);

    const nextStep = () => {
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const isStepValid = () => {
        if (currentStep === 1) {
            return !!(
                formData.name?.trim() &&
                formData.address?.trim() &&
                formData.birthdate &&
                formData.birthdate.trim() &&
                formData.sex?.trim() &&
                ['male', 'female'].includes(formData.sex.toLowerCase()) &&
                formData.residence?.trim() &&
                formData.civilStatus?.trim() &&
                formData.occupation?.trim() &&
                formData.annualGrossIncome &&
                !isNaN(Number(formData.annualGrossIncome)) &&
                formData.contact_number?.trim()
            );
        }
        if (currentStep === 2) {
            return !!formData.selectedStall?.trim();
        }
        return true;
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
        setIsSubmitting(true);

        // Debug: Log form data before submission
        console.log('Form data being submitted:', formData);
        console.log('Current step:', currentStep);
        console.log('Is step valid?', isStepValid());
        console.log('All form fields:', {
            name: formData.name,
            address: formData.address,
            birthdate: formData.birthdate,
            sex: formData.sex,
            residence: formData.residence,
            civilStatus: formData.civilStatus,
            occupation: formData.occupation,
            annualGrossIncome: formData.annualGrossIncome,
            contact_number: formData.contact_number,
            selectedStall: formData.selectedStall,
        });

        // Move to processing step
        setCurrentStep(4);
        setIsProcessing(true);

        // Simulate 2-second processing delay
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Submit the form
        const submissionData = {
            name: formData.name?.trim() || '',
            address: formData.address?.trim() || '',
            birthdate: formData.birthdate || '', // expect YYYY-MM-DD
            sex: formData.sex || '',
            residence: formData.residence?.trim() || '',
            civilStatus: formData.civilStatus || '',
            occupation: formData.occupation?.trim() || '',
            annualGrossIncome: formData.annualGrossIncome
                ? Number(formData.annualGrossIncome.replace(/[^0-9.]/g, ''))
                : null,
            contact_number: formData.contact_number?.trim() || '',
            selectedStall: formData.selectedStall?.trim() || '',
        };

        console.log('🚀 ABOUT TO SUBMIT WITH DATA:', submissionData);
        console.log('🚀 SUBMISSION URL:', rentalApplication.store().url);

        router.post(rentalApplication.store().url, submissionData, {
            preserveScroll: true,
            onStart: () => {
                console.log('🚀 REQUEST STARTED');
            },
            onSuccess: () => {
                console.log('✅ REQUEST SUCCESSFUL');
                setIsProcessing(false);
                setIsSubmitted(true);
                toast.success('Application Submitted Successfully!', {
                    description:
                        'Your rental application has been submitted and is now under review.',
                    duration: 5000,
                });
            },
            onError: (errors: Record<string, string>) => {
                console.error('❌ REQUEST FAILED:', errors);

                setIsProcessing(false);
                setIsSubmitting(false);
                setCurrentStep(3);

                // Better error display
                const firstError =
                    Object.values(errors)[0] ||
                    'Please check the highlighted fields.';
                toast.error('Unable to submit application', {
                    description: firstError,
                    duration: 6000,
                });

                // Optional: highlight invalid fields in UI if you have error state
            },
            onFinish: () => {
                setIsSubmitting(false);
                setIsProcessing(false);
            },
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
                            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                            </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-sm">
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
                <DialogHeader className="border-b-2 border-blue-500 py-2">
                    <DialogTitle className="text-xl text-center sm:text-2xl font-bold text-blue-600 ">
                        Stall Rental Application
                    </DialogTitle>
                    <DialogDescription className="text-sm text-blue-400 text-center">
                        Please provide your information and select a stall to
                        apply for a space.
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-4">
                    <HorizontalStepper
                        currentStep={isSubmitted ? 5 : currentStep}
                        isSubmitted={isSubmitted}
                    />

                    <form onSubmit={handleSubmit} className="mt-6">
                        <div className="bg-white rounded-lg border">
                            <RentalApplicationDetails
                                currentStep={currentStep}
                                vendorData={formData}
                                onInputChange={handleInputChange}
                                stalls={stalls}
                            />
                        </div>

                        <div className="flex justify-between items-center mt-6 pt-4 border-t">
                            <div>
                                {currentStep > 1 && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={prevStep}
                                        disabled={isSubmitting}
                                        size="sm"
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
                                        className="bg-blue-600 hover:bg-blue-700 min-w-[110px]"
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
