import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

import RentalFormSteps from './RentalFormSteps';
import VerticalStepper from './VerticalStepper';

interface Stall {
    id: string;
    name: string;
    status: 'available' | 'occupied';
}

interface RentalApplicationData {
    name: string;
    address: string;
    age: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: string;
    contact: string;
    selectedStall: string;
}

interface RentalApplicationFormProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
}

export default function RentalApplicationForm({
    vendorData,
    stalls,
}: RentalApplicationFormProps) {
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<RentalApplicationData>({
        name: vendorData?.name || '',
        address: vendorData?.address || '',
        age: vendorData?.age || '',
        sex: vendorData?.sex || '',
        residence: vendorData?.residence || '',
        civilStatus: vendorData?.civilStatus || '',
        occupation: vendorData?.occupation || '',
        annualGrossIncome: vendorData?.annualGrossIncome || '',
        contact: vendorData?.contact || '',
        selectedStall: vendorData?.selectedStall || '',
    });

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
                formData.age?.trim() &&
                formData.residence?.trim() &&
                formData.civilStatus?.trim() &&
                formData.occupation?.trim() &&
                formData.annualGrossIncome?.trim() &&
                formData.contact?.trim()
            );
        }
        if (currentStep === 2) {
            return !!formData.selectedStall; // Stall selection required
        }
        if (currentStep === 3) {
            return true; // Submit step - always valid if we reach it
        }
        return true; // Step 4 is review step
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
        try {
            // Replace with real API call
            await new Promise((r) => setTimeout(r, 1400));
            alert('Application submitted successfully!');
        } catch {
            alert('Submission failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AppSidebarLayout>
            <Head title="Stall Rental Application" />

            <div className="min-h-screen bg-gray-50 py-2 sm:py-8 lg:py-10">
                <div className="w-full px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-center">
                        {/* Form content with stepper inside */}
                        <div className="w-full max-w-7x1">
                            <form onSubmit={handleSubmit}>
                                <Card className="border shadow-sm rounded-lg sm:rounded-xl overflow-hidden">
                                    <CardContent className="p-5 sm:p-6 lg:p-8">
                                        <div className="flex flex-col lg:flex-row gap-6">
                                            {/* Vertical stepper - hidden on mobile */}
                                            <VerticalStepper
                                                currentStep={currentStep}
                                            />

                                            {/* Form steps */}
                                            <div className="flex-1">
                                                <RentalFormSteps
                                                    currentStep={currentStep}
                                                    vendorData={formData}
                                                    onInputChange={
                                                        handleInputChange
                                                    }
                                                    stalls={stalls}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>

                                    <CardFooter className="flex justify-between px-5 sm:px-6 lg:px-8 py-4 sm:py-5 bg-gray-50 border-t">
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
                                                    className="bg-green-600 hover:bg-green-700 min-w-[110px] sm:min-w-[130px]"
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
                                                    className="bg-green-600 hover:bg-green-700 min-w-[150px] sm:min-w-[170px]"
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
