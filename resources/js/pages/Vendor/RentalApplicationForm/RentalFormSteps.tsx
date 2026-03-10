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

interface Props {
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
}: Props) {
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

    const handleChange = (
        field: keyof RentalApplicationData,
        value: string,
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        onInputChange?.(field, value);
    };

    return (
        <>
            {currentStep === 1 && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Column 1 */}
                        <div className="space-y-3.5">
                            <div>
                                <Label
                                    htmlFor="name"
                                    className="text-xs font-medium"
                                >
                                    Full name
                                </Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    readOnly
                                    className="mt-1 h-8 text-sm bg-muted/40"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="address"
                                    className="text-xs font-medium"
                                >
                                    Address
                                </Label>
                                <Input
                                    id="address"
                                    value={formData.address}
                                    onChange={(e) =>
                                        handleChange('address', e.target.value)
                                    }
                                    placeholder="Complete address"
                                    className="mt-1 h-8 text-sm"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="age"
                                    className="text-xs font-medium"
                                >
                                    Age
                                </Label>
                                <Input
                                    id="age"
                                    type="number"
                                    value={formData.age}
                                    onChange={(e) =>
                                        handleChange('age', e.target.value)
                                    }
                                    placeholder="Age"
                                    className="mt-1 h-8 text-sm"
                                />
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-3.5">
                            <div>
                                <Label
                                    htmlFor="residence"
                                    className="text-xs font-medium"
                                >
                                    Residence
                                </Label>
                                <Input
                                    id="residence"
                                    value={formData.residence}
                                    onChange={(e) =>
                                        handleChange(
                                            'residence',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="City / Municipality"
                                    className="mt-1 h-8 text-sm"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="civilStatus"
                                    className="text-xs font-medium"
                                >
                                    Civil status
                                </Label>
                                <Select
                                    value={formData.civilStatus}
                                    onValueChange={(v) =>
                                        handleChange('civilStatus', v)
                                    }
                                >
                                    <SelectTrigger className="mt-1 h-8 text-sm">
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
                                    className="text-xs font-medium"
                                >
                                    Occupation
                                </Label>
                                <Input
                                    id="occupation"
                                    value={formData.occupation}
                                    onChange={(e) =>
                                        handleChange(
                                            'occupation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Current occupation"
                                    className="mt-1 h-8 text-sm"
                                />
                            </div>
                        </div>

                        {/* Column 3 */}
                        <div className="space-y-3.5">
                            <div>
                                <Label
                                    htmlFor="annualGrossIncome"
                                    className="text-xs font-medium"
                                >
                                    Annual gross income
                                </Label>
                                <Input
                                    id="annualGrossIncome"
                                    value={formData.annualGrossIncome}
                                    onChange={(e) =>
                                        handleChange(
                                            'annualGrossIncome',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. 180000"
                                    className="mt-1 h-8 text-sm"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="contact"
                                    className="text-xs font-medium"
                                >
                                    Contact number
                                </Label>
                                <Input
                                    id="contact"
                                    value={formData.contact}
                                    onChange={(e) =>
                                        handleChange('contact', e.target.value)
                                    }
                                    placeholder="09XXXXXXXXX"
                                    className="mt-1 h-8 text-sm"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 2 && (
                <div className="space-y-5">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Choose stall
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Select an available stall from the map or list below
                        </p>
                    </div>

                    {/* Map placeholder – consider replacing with interactive StallMap */}
                    <div className="bg-muted/40 rounded-lg border p-3">
                        <div className="overflow-auto">
                            <img
                                src="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                                alt="Floor plan"
                                className="w-full h-auto max-h-[420px] object-contain"
                            />
                        </div>

                        <div className="flex flex-wrap gap-4 mt-3 text-xs">
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 bg-emerald-500 rounded-sm" />
                                <span className="text-gray-600">Available</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 bg-red-500 rounded-sm" />
                                <span className="text-gray-600">Occupied</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <div className="w-3 h-3 bg-blue-500 rounded-sm" />
                                <span className="text-gray-600">Selected</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 3 && (
                <div className="space-y-5">
                    <h2 className="text-lg font-semibold">Ready to submit</h2>

                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 text-sm">
                        <div className="flex gap-2.5 items-start">
                            <div className="text-emerald-600 mt-0.5">✓</div>
                            <div className="text-emerald-800">
                                <p className="font-medium">
                                    Application complete
                                </p>
                                <p className="mt-0.5">
                                    Review your details and click submit to
                                    continue.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 4 && (
                <div className="space-y-5">
                    <h2 className="text-lg font-semibold">Review & submit</h2>

                    <div className="bg-gray-50/70 border rounded-lg p-4 space-y-5 text-sm">
                        <div>
                            <h3 className="font-medium mb-2">
                                Personal information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                                {[
                                    ['Full name', formData.name],
                                    ['Address', formData.address],
                                    ['Age', formData.age],
                                    ['Residence', formData.residence],
                                    [
                                        'Civil status',
                                        formData.civilStatus || '—',
                                    ],
                                    ['Occupation', formData.occupation],
                                    [
                                        'Annual income',
                                        formData.annualGrossIncome,
                                    ],
                                    ['Contact', formData.contact],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <span className="text-gray-500">
                                            {label}:
                                        </span>{' '}
                                        <span className="text-gray-900">
                                            {value || '—'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="font-medium mb-2">Stall</h3>
                            <div className="text-gray-900">
                                {formData.selectedStall
                                    ? stalls.find(
                                          (s) =>
                                              s.id === formData.selectedStall,
                                      )?.name
                                    : '—'}
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm">
                        <div className="flex gap-2.5 items-start">
                            <div className="text-blue-600 mt-0.5">i</div>
                            <div className="text-blue-800">
                                <p className="font-medium">
                                    Application will be reviewed
                                </p>
                                <p className="mt-0.5">
                                    You’ll receive an update within 3–5 business
                                    days.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
