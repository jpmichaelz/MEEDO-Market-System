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
import StallMap from './StallMap';

interface Stall {
    id: string;
    name: string;
    status: 'available' | 'occupied';
    stall_number: string;
    x?: number;
    y?: number;
    occupied?: boolean;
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

interface Props {
    currentStep: number;
    vendorData?: RentalApplicationData;
    onInputChange?: (field: keyof RentalApplicationData, value: string) => void;
    stalls: Stall[];
}

function ReviewItem({
    label,
    value,
}: {
    label: string;
    value: string | undefined;
}) {
    return (
        <div className="flex flex-col gap-0.5 whitespace-nowrap overflow-hidden">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                {label}
            </span>
            <span className="text-[13px] font-bold text-slate-800 truncate">
                {value || '—'}
            </span>
        </div>
    );
}

export default function RentalApplicationDetails({
    currentStep,
    vendorData,
    onInputChange,
    stalls,
}: Props) {
    const [formData, setFormData] = useState<RentalApplicationData>(() => ({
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
    }));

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
                <div className="p-1.5 sm:p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 sm:gap-4">
                        {/* Column 1 */}
                        <div className="space-y-1.5 sm:space-y-3.5">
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
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm bg-muted/40"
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
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="birthdate"
                                    className="text-xs font-medium"
                                >
                                    Birthdate
                                </Label>
                                <Input
                                    id="birthdate"
                                    type="date"
                                    value={formData.birthdate}
                                    onChange={(e) =>
                                        handleChange(
                                            'birthdate',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-1.5 sm:space-y-3.5">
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
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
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
                                    <SelectTrigger className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm">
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
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* Column 3 */}
                        <div className="space-y-1.5 sm:space-y-3.5">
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
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
                                />
                            </div>
                            {/* Contact Number */}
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
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
                                />
                            </div>

                            {/* Sex inputs */}
                            <div>
                                <Label
                                    htmlFor="sex"
                                    className="text-xs font-medium"
                                >
                                    Sex
                                </Label>
                                <Input
                                    id="sex"
                                    value={formData.sex}
                                    onChange={(e) =>
                                        handleChange('sex', e.target.value)
                                    }
                                    placeholder="Male or Female"
                                    className="mt-0.5 h-6 sm:h-8 text-xs sm:text-sm"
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

                    {/* Interactive StallMap */}
                    <div className="bg-muted/40 rounded-lg p-3">
                        <StallMap
                            stalls={stalls.map((stall) => ({
                                id: stall.id,
                                status: stall.status,
                                x: 0,
                                y: 0,
                                occupied: stall.status === 'occupied',
                            }))}
                            selectedStall={formData.selectedStall}
                            onStallSelect={(stallId: string) =>
                                handleChange('selectedStall', stallId)
                            }
                        />
                    </div>
                </div>
            )}

            {currentStep === 3 && (
                <div className="space-y-4">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-bold text-gray-900 leading-none">
                            Submit & Review
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Verify your application details before final
                            submission
                        </p>
                    </div>

                    <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
                        <div className="bg-muted/30 px-4 py-2 border-b">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Final Summary
                            </h3>
                        </div>
                        <div className="p-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                                {/* Column 1: Identity */}
                                <div className="space-y-3">
                                    <ReviewItem
                                        label="Full Name"
                                        value={formData.name}
                                    />
                                    <ReviewItem
                                        label="Birthdate"
                                        value={formData.birthdate}
                                    />
                                    <ReviewItem
                                        label="Address"
                                        value={formData.address}
                                    />
                                </div>

                                {/* Column 2: Status & Career */}
                                <div className="space-y-3 uppercase">
                                    <ReviewItem
                                        label="Occupation"
                                        value={formData.occupation}
                                    />
                                    <ReviewItem
                                        label="Annual Income"
                                        value={
                                            formData.annualGrossIncome
                                                ? `₱${Number(formData.annualGrossIncome).toLocaleString()}`
                                                : '—'
                                        }
                                    />
                                    <ReviewItem
                                        label="Civil Status"
                                        value={formData.civilStatus}
                                    />
                                </div>

                                {/* Column 3: Contact & Stall */}
                                <div className="space-y-3">
                                    <ReviewItem
                                        label="Contact Number"
                                        value={formData.contact}
                                    />
                                    <div className="pt-2 border-t border-dashed">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-primary uppercase tracking-tight">
                                                Selected Stall
                                            </label>
                                            <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 flex items-center justify-between">
                                                <div className="flex flex-col leading-tight">
                                                    <span className="text-xs font-bold text-emerald-900">
                                                        {formData.selectedStall
                                                            ? stalls.find(
                                                                  (s) =>
                                                                      s.id ===
                                                                      formData.selectedStall,
                                                              )?.name
                                                            : 'No stall selected'}
                                                    </span>
                                                    <span className="text-[10px] text-emerald-600 font-mono">
                                                        {formData.selectedStall
                                                            ? `STALL NO: ${stalls.find((s) => s.id === formData.selectedStall)?.stall_number || formData.selectedStall}`
                                                            : ''}
                                                    </span>
                                                </div>
                                                {formData.selectedStall && (
                                                    <div className="px-1.5 py-0.5 bg-emerald-600 text-white rounded text-[10px] font-bold">
                                                        gym_
                                                        {formData.selectedStall}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                        <div className="flex gap-2.5 items-start">
                            <div className="text-blue-600">
                                <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                            <p className="text-[11px] leading-relaxed text-blue-800 font-medium">
                                By clicking submit, you certify that all
                                information provided is true and accurate. Your
                                application will undergo administrative
                                verification.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {currentStep === 4 && (
                <div className="space-y-6 flex flex-col items-center justify-center py-10 text-center">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                        <svg
                            className="w-8 h-8 animate-spin"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            ></circle>
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                        </svg>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Processing Application
                        </h2>
                        <p className="text-gray-500 mt-2 max-w-sm">
                            We are finalizing your rental application. This may
                            take a few moments...
                        </p>
                    </div>

                    <div className="w-full max-w-md bg-blue-50 border border-blue-100 rounded-lg p-4 text-left text-sm mt-4">
                        <div className="flex gap-2.5 items-start">
                            <div className="text-blue-600 mt-0.5">i</div>
                            <div className="text-blue-800">
                                <p className="font-medium">
                                    What happens next?
                                </p>
                                <p className="mt-1">
                                    1. Secure document verification
                                    <br />
                                    2. Rental background check
                                    <br />
                                    3. Final approval from administration
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
