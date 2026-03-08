import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';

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

interface RentalFormStepsProps {
    currentStep: number;
    vendorData?: RentalApplicationData;
    onInputChange?: (field: keyof RentalApplicationData, value: string) => void;
    stalls: Stall[];
}

export default function RentalFormSteps({
    currentStep,
    vendorData,
    onInputChange,
    stalls,
}: RentalFormStepsProps) {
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
        selectedStall: '',
    });

    const handleInputChange = (
        field: keyof RentalApplicationData,
        value: string,
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        onInputChange?.(field, value);
    };

    return (
        <>
            {currentStep === 1 && (
                <div className="space-y-5 sm:space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-4 sm:gap-y-5">
                        {/* First column */}
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="name"
                                    className="text-sm font-medium"
                                >
                                    Full Name
                                </Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    className="mt-1 h-9 text-sm bg-gray-50"
                                    readOnly
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="address"
                                    className="text-sm font-medium"
                                >
                                    Address
                                </Label>
                                <Input
                                    id="address"
                                    value={formData.address}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'address',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Complete address"
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="age"
                                    className="text-sm font-medium"
                                >
                                    Age
                                </Label>
                                <Input
                                    id="age"
                                    type="number"
                                    value={formData.age}
                                    onChange={(e) =>
                                        handleInputChange('age', e.target.value)
                                    }
                                    placeholder="Your age"
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>
                        </div>

                        {/* Second column */}
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="residence"
                                    className="text-sm font-medium"
                                >
                                    Residence
                                </Label>
                                <Input
                                    id="residence"
                                    value={formData.residence}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'residence',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="City/Municipality"
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="civilStatus"
                                    className="text-sm font-medium"
                                >
                                    Civil Status
                                </Label>
                                <Select
                                    value={formData.civilStatus}
                                    onValueChange={(val) =>
                                        handleInputChange('civilStatus', val)
                                    }
                                >
                                    <SelectTrigger className="mt-1 h-9 text-sm">
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="single">
                                            Single
                                        </SelectItem>
                                        <SelectItem value="married">
                                            Married
                                        </SelectItem>
                                        <SelectItem value="widowed">
                                            Widowed
                                        </SelectItem>
                                        <SelectItem value="separated">
                                            Separated
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label
                                    htmlFor="occupation"
                                    className="text-sm font-medium"
                                >
                                    Occupation
                                </Label>
                                <Input
                                    id="occupation"
                                    value={formData.occupation}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'occupation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Current occupation"
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>
                        </div>

                        {/* Third column */}
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="annualGrossIncome"
                                    className="text-sm font-medium"
                                >
                                    Annual Gross Income
                                </Label>
                                <Input
                                    id="annualGrossIncome"
                                    value={formData.annualGrossIncome}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'annualGrossIncome',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. 180000"
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>

                            <div>
                                <Label
                                    htmlFor="contact"
                                    className="text-sm font-medium"
                                >
                                    Contact Number
                                </Label>
                                <Input
                                    id="contact"
                                    value={formData.contact}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'contact',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="09XXXXXXXXX"
                                    className="mt-1 h-9 text-sm"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 2 && (
                <div className="space-y-6">
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                            Select your stall location
                        </h2>
                        <p className="text-sm text-gray-600">
                            Click on an available stall (green) on the map below
                            to select your preferred location
                        </p>
                    </div>

                    {/* Stall Map */}
                    <div className="bg-gray-50 rounded-lg p-4 border">
                        <div className="w-full overflow-auto">
                            <img
                                src="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                                alt="Market Floor Plan"
                                className="w-full h-auto max-h-[600px] object-contain"
                            />
                        </div>

                        {/* Map Legend */}
                        <div className="flex flex-wrap gap-4 mt-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded"></div>
                                <span className="text-gray-700">Available</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-red-500 rounded"></div>
                                <span className="text-gray-700">Occupied</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                                <span className="text-gray-700">Selected</span>
                            </div>
                        </div>
                    </div>

                    {/* Stall Selection Details */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Available Stalls List */}
                        <div className="bg-white rounded-lg border p-4">
                            <h3 className="font-semibold text-gray-900 mb-3">
                                Available Stalls
                            </h3>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {stalls
                                    .filter((s) => s.status === 'available')
                                    .map((stall) => (
                                        <div
                                            key={stall.id}
                                            className={`p-3 rounded border cursor-pointer transition-colors ${
                                                formData.selectedStall ===
                                                stall.id
                                                    ? 'bg-blue-50 border-blue-300'
                                                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                            }`}
                                            onClick={() =>
                                                handleInputChange(
                                                    'selectedStall',
                                                    stall.id,
                                                )
                                            }
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {stall.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        Click to select
                                                    </p>
                                                </div>
                                                <div
                                                    className={`w-3 h-3 rounded-full ${
                                                        formData.selectedStall ===
                                                        stall.id
                                                            ? 'bg-blue-500'
                                                            : 'bg-green-500'
                                                    }`}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        {/* Selected Stall Info */}
                        <div className="bg-white rounded-lg border p-4">
                            <h3 className="font-semibold text-gray-900 mb-3">
                                Your Selection
                            </h3>
                            {formData.selectedStall ? (
                                <div className="space-y-3">
                                    <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {
                                                        stalls.find(
                                                            (s) =>
                                                                s.id ===
                                                                formData.selectedStall,
                                                        )?.name
                                                    }
                                                </p>
                                                <p className="text-sm text-blue-700">
                                                    Selected stall
                                                </p>
                                            </div>
                                            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                                        </div>
                                    </div>

                                    <div className="text-sm text-gray-600 space-y-1">
                                        <p>• Monthly rental rate applies</p>
                                        <p>
                                            • 1-month advance payment required
                                        </p>
                                        <p>• Valid business permit needed</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <svg
                                            className="w-6 h-6 text-gray-400"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                                            />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 text-sm">
                                        No stall selected yet
                                    </p>
                                    <p className="text-gray-400 text-xs mt-1">
                                        Click on the map or list to select
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 3 && (
                <div className="space-y-6">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                        Submit Application
                    </h2>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                        <div className="flex items-start gap-3">
                            <div className="text-green-600 mt-0.5">
                                <svg
                                    className="w-6 h-6"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </div>
                            <div className="text-sm text-green-800">
                                <p className="font-medium mb-1">
                                    Ready to Submit
                                </p>
                                <p>
                                    Your application is complete and ready for
                                    submission. Click the submit button to
                                    proceed.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 4 && (
                <div className="space-y-6">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                        Review Application
                    </h2>

                    <div className="bg-gray-50 rounded-lg p-6 space-y-6">
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-3">
                                Applicant Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Full Name:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.name || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Address:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.address || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Age:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.age || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Residence:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.residence || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Civil Status:
                                    </span>
                                    <p className="text-gray-900 capitalize">
                                        {formData.civilStatus || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Occupation:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.occupation || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Annual Gross Income:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.annualGrossIncome ||
                                            'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <span className="font-medium text-gray-600">
                                        Contact Number:
                                    </span>
                                    <p className="text-gray-900">
                                        {formData.contact || 'Not provided'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold text-gray-900 mb-3">
                                Stall Selection
                            </h3>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">
                                    Selected Stall:
                                </span>
                                <p className="text-gray-900">
                                    {formData.selectedStall
                                        ? stalls.find(
                                              (s) =>
                                                  s.id ===
                                                  formData.selectedStall,
                                          )?.name
                                        : 'Not selected'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <div className="text-blue-600 mt-0.5">
                                <svg
                                    className="w-5 h-5"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </div>
                            <div className="text-sm text-blue-800">
                                <p className="font-medium mb-1">
                                    Application Submitted
                                </p>
                                <p>
                                    Your application has been submitted
                                    successfully! You will receive notification
                                    about the status within 3-5 business days.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
