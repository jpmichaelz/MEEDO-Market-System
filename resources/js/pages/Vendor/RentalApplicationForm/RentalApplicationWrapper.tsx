import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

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
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Rental Application', href: '/vendor/rental-application' },
];

import HorizontalStepper from './HorizontalStepper';
import RentalApplicationDetails from './RentalApplicationDetails';

interface Stall {
    stall_id: number;
    section_id: number;
    stall_number: string;
    rental_rate: string;
    status: 'available' | 'occupied';
    establishment: string;
    created_at: string;
    updated_at: string;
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
        localStorage.setItem('rental_form_step', currentStep.toString());
        localStorage.setItem('rental_form_data', JSON.stringify(formData));
    }, [currentStep, formData]);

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
                formData.contact_number?.trim()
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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isStepValid()) return;
        setIsSubmitting(true);

        console.log('🚀 Submitting rental application:', formData);
        console.log('🚀 Form data details:', JSON.stringify(formData, null, 2));

        // Use Inertia.js router for submission
        console.log('🚀 Starting Inertia POST request...');
        router.post(
            '/vendor/rental-application',
            Object.fromEntries(
                Object.entries(formData).map(([key, value]) => [
                    key,
                    typeof value === 'string' ? value : value.toString(),
                ]) as [string, string][],
            ) as Record<string, string>,
            {
                onStart: () => {
                    console.log('🚀 Inertia request started');
                },
                onSuccess: (page) => {
                    console.log('✅ Application submitted successfully!', page);
                    console.log('✅ Redirecting to dashboard...');
                    setIsSubmitting(false);
                },
                onError: (errors) => {
                    console.error('❌ Submission failed:', errors);
                    setIsSubmitting(false);
                },
                onFinish: () => {
                    console.log('🏁 Inertia request finished');
                    setIsSubmitting(false);
                },
                onProgress: (progress) => {
                    console.log('📊 Progress:', progress);
                },
            },
        );
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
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
