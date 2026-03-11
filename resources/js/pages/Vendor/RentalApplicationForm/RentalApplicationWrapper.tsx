import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, router } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import rentalApplication from '@/routes/vendor/rental-application';
import HorizontalStepper from './HorizontalStepper';
import RentalApplicationDetails from './RentalApplicationDetails';

interface Stall {
    id: string;
    name: string;
    status: 'available' | 'occupied';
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
    contact: string;
    selectedStall: string;
}

interface RentalApplicationWrapperProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
}

export default function RentalApplicationWrapper({
    vendorData,
    stalls,
}: RentalApplicationWrapperProps) {
    const [currentStep, setCurrentStep] = useState(() => {
        const savedStep = localStorage.getItem('rental_form_step');
        if (savedStep) return parseInt(savedStep, 10);
        return 1;
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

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
            contact: vendorData?.contact || '',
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
                formData.birthdate?.toString().trim() &&
                formData.residence?.trim() &&
                formData.civilStatus?.trim() &&
                formData.occupation?.trim() &&
                formData.annualGrossIncome?.toString().trim() &&
                formData.contact?.trim()
            );
        }
        if (currentStep === 2) {
            return !!formData.selectedStall; // Stall selection required
        }
        if (currentStep === 3) {
            return true; // Submit step - always valid if we reach it
        }
        return true; // Step 4 review step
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

        router.post(
            rentalApplication.store().url,
            { ...formData },
            {
                preserveScroll: true,
                onSuccess: () => {
                    // Clear saved data on successful submit
                    localStorage.removeItem('rental_form_step');
                    localStorage.removeItem('rental_form_data');
                    setIsSubmitted(true);
                    toast.success('Application Submitted!', {
                        description:
                            'Your rental application has been sent for review.',
                        duration: 5000,
                    });
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error('Submission failed', {
                        description:
                            firstError ||
                            'Please check your form and try again.',
                    });
                },
                onFinish: () => {
                    setIsSubmitting(false);
                },
            },
        );
    };

    // Confirmation screen after successful submission
    if (isSubmitted) {
        return (
            <AppSidebarLayout>
                <Head title="Application Submitted" />
                <div className="min-h-screen bg-gray-50 py-4 sm:py-8 lg:py-10 flex flex-col items-center">
                    <div className="w-full px-4 sm:px-6 lg:px-8 mt-4">
                        <div className="flex justify-center">
                            <div className="w-full max-w-2xl">
                                <Card className="border shadow-sm rounded-lg sm:rounded-xl overflow-hidden">
                                    <CardContent className="p-8 sm:p-12 bg-white text-center">
                                        <div className="flex justify-center mb-6">
                                            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                                                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                                            </div>
                                        </div>

                                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
                                            Application Submitted Successfully
                                        </h2>

                                        <p className="text-gray-500 text-base sm:text-lg max-w-md mx-auto mb-2">
                                            Your rental application has been
                                            submitted and is now under review.
                                        </p>

                                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-6 mb-8 text-sm">
                                            <div className="flex gap-2.5 items-start justify-center">
                                                <div className="text-amber-600 mt-0.5 text-lg">
                                                    ⏳
                                                </div>
                                                <div className="text-amber-800 text-left">
                                                    <p className="font-semibold">
                                                        Waiting for Market
                                                        Supervisor Approval
                                                    </p>
                                                    <p className="mt-1">
                                                        The Market Supervisor
                                                        will review your
                                                        application and you will
                                                        be notified once a
                                                        decision has been made.
                                                        This typically takes 3–5
                                                        business days.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <Button
                                            onClick={() =>
                                                router.visit(
                                                    route('vendor.dashboard'),
                                                )
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 min-w-[180px] shadow-sm"
                                        >
                                            Back to Dashboard
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>
            </AppSidebarLayout>
        );
    }

    return (
        <AppSidebarLayout>
            <Head title="Stall Rental Application" />
            <div className="min-h-screen bg-gray-50 py-4 sm:py-8 lg:py-10 flex flex-col items-center">
                <HorizontalStepper currentStep={currentStep} />

                <div className="w-full px-4 sm:px-6 lg:px-8 mt-4">
                    <div className="flex justify-center">
                        {/* Form content with stepper inside */}
                        <div className="w-full max-w-7x1">
                            <form onSubmit={handleSubmit}>
                                <Card className="border shadow-sm rounded-lg sm:rounded-xl overflow-hidden">
                                    <CardHeader className="bg-white border-b px-5 sm:px-6 lg:px-8 py-3">
                                        <CardTitle className="text-xl sm:text-2xl font-bold text-blue-600">
                                            Rental Application Form
                                        </CardTitle>
                                        <CardDescription className="text-sm text-blue-400">
                                            Please provide your information and
                                            select a stall to apply for a space.
                                        </CardDescription>
                                    </CardHeader>
                                    w
                                    <CardContent className="p-5 sm:p-6 lg:p-8 bg-white">
                                        {/* Form steps */}
                                        <div className="w-full">
                                            <RentalApplicationDetails
                                                currentStep={currentStep}
                                                vendorData={formData}
                                                onInputChange={
                                                    handleInputChange
                                                }
                                                stalls={stalls}
                                            />
                                        </div>
                                    </CardContent>
                                    <CardFooter className="flex justify-between px-5 sm:px-6 lg:px-8 py-2 sm:py-3 bg-gray-50 border-t align-center">
                                        <div>
                                            {currentStep > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={prevStep}
                                                    disabled={isSubmitting}
                                                    size="sm"
                                                    className="sm:size-default"
                                                >
                                                    Previous
                                                </Button>
                                            )}
                                        </div>
                                        <div>
                                            {currentStep < 4 ? (
                                                <Button
                                                    type="button"
                                                    onClick={nextStep}
                                                    disabled={
                                                        !isStepValid() ||
                                                        isSubmitting
                                                    }
                                                    className="bg-blue-600 hover:bg-blue-700 min-w-[110px] sm:min-w-[130px] shadow-sm"
                                                    size="sm"
                                                >
                                                    Next
                                                </Button>
                                            ) : (
                                                <Button
                                                    type="submit"
                                                    disabled={
                                                        isSubmitting ||
                                                        !isStepValid()
                                                    }
                                                    className="bg-blue-600 hover:bg-blue-700 min-w-[150px] sm:min-w-[170px] shadow-sm"
                                                    size="sm"
                                                >
                                                    {isSubmitting
                                                        ? 'Submitting...'
                                                        : 'Submit Application'}
                                                </Button>
                                            )}
                                        </div>
                                    </CardFooter>
                                </Card>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
