import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import React, { useEffect, useRef, useState } from 'react';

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
    const [isSvgLoaded, setIsSvgLoaded] = useState(false);
    const svgRef = useRef<HTMLObjectElement>(null);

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

    // Dynamically update the stall background colors based on the selectedStall state.
    // Runs whenever `formData.selectedStall` changes or the SVG is fully loaded.
    useEffect(() => {
        if (!isSvgLoaded) return;
        const svgDoc = svgRef.current?.contentDocument;
        if (!svgDoc) return;

        // Loop through all gym stalls to apply or clear the red fill color
        for (let i = 1; i <= 15; i++) {
            const stallId = `gym_${i}`;
            const stallElement = svgDoc.querySelector(
                `[data-cell-id="${stallId}"]`,
            ) as HTMLElement;

            if (stallElement) {
                if (formData.selectedStall === stallId) {
                    // Highlight selected stall red
                    stallElement.style.fill = '#ef4444'; // red-500
                    stallElement
                        .querySelectorAll('path, rect, polygon, circle')
                        .forEach((el) => {
                            (el as HTMLElement).style.fill = '#ef4444';
                        });
                } else {
                    // Reset styling for unselected stalls
                    stallElement.style.fill = '';
                    stallElement
                        .querySelectorAll('path, rect, polygon, circle')
                        .forEach((el) => {
                            (el as HTMLElement).style.fill = '';
                        });
                }
            }
        }
    }, [formData.selectedStall, isSvgLoaded]);

    // Handle initial setup when SVG document loads into the <object> element
    const handleSvgLoad = (e: React.SyntheticEvent<HTMLObjectElement>) => {
        const svgDoc = (e.target as HTMLObjectElement).contentDocument;
        if (!svgDoc) return;

        // Attach click listeners to all stalls so we can track selection
        for (let i = 1; i <= 15; i++) {
            const stallId = `gym_${i}`;
            const stallElement = svgDoc.querySelector(
                `[data-cell-id="${stallId}"]`,
            );
            if (stallElement) {
                stallElement.addEventListener('click', (event) => {
                    event.stopPropagation();
                    // Update the state with the clicked stall's ID
                    handleChange('selectedStall', stallId);
                });
                (stallElement as HTMLElement).style.cursor = 'pointer';
            }
        }
        setIsSvgLoaded(true);
    };

    return (
        <>
            {currentStep === 1 && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {/* Column 1 */}
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="name"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Full name
                                </Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    readOnly
                                    className="mt-1 h-12 text-base bg-slate-100/70 border-slate-200 text-slate-700 font-medium"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="address"
                                    className="text-sm font-medium text-gray-700"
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
                                    className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="age"
                                    className="text-sm font-medium text-gray-700"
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
                                    className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                        </div>

                        {/* Column 2 */}
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="residence"
                                    className="text-sm font-medium text-gray-700"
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
                                    className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="civilStatus"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Civil status
                                </Label>
                                <Select
                                    value={formData.civilStatus}
                                    onValueChange={(v) =>
                                        handleChange('civilStatus', v)
                                    }
                                >
                                    <SelectTrigger className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all">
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
                                    className="text-sm font-medium text-gray-700"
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
                                    className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                        </div>

                        {/* Column 3 */}
                        <div className="space-y-4">
                            <div>
                                <Label
                                    htmlFor="annualGrossIncome"
                                    className="text-sm font-medium text-gray-700"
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
                                    className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                />
                            </div>
                            <div>
                                <Label
                                    htmlFor="contact"
                                    className="text-sm font-medium text-gray-700"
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
                                    className="mt-1 h-12 text-base bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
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
                            <object
                                ref={svgRef}
                                data="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                                type="image/svg+xml"
                                className="w-full h-auto max-h-[420px] object-contain"
                                onLoad={handleSvgLoad}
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

                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 text-sm mb-4">
                        <div className="flex gap-2.5 items-start">
                            <div className="text-emerald-600 mt-0.5">✓</div>
                            <div className="text-emerald-800">
                                <p className="font-medium">
                                    Application complete
                                </p>
                                <p className="mt-0.5">
                                    Review your details below and click next to
                                    continue.
                                </p>
                            </div>
                        </div>
                    </div>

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
                                    <div key={label as string}>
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
                            <h3 className="font-medium mb-2">
                                Stall selection
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                                <div>
                                    <span className="text-gray-500">
                                        Location:
                                    </span>{' '}
                                    <span className="text-gray-900 font-medium">
                                        {formData.selectedStall?.startsWith(
                                            'gym_',
                                        )
                                            ? 'Public Gymnasium'
                                            : formData.selectedStall?.startsWith(
                                                    'terminal_',
                                                )
                                              ? 'Bus Terminal'
                                              : formData.selectedStall
                                                ? 'Public Market'
                                                : '—'}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-500">
                                        Stall ID/Name:
                                    </span>{' '}
                                    <span className="text-gray-900 font-medium">
                                        {formData.selectedStall
                                            ? stalls.find(
                                                  (s) =>
                                                      s.id ===
                                                      formData.selectedStall,
                                              )?.name ||
                                              formData.selectedStall
                                                  .replace('gym_', 'Stall ')
                                                  .replace('_', ' ')
                                            : '—'}
                                    </span>
                                </div>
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
                            <h3 className="font-medium mb-2">
                                Stall selection
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                                <div>
                                    <span className="text-gray-500">
                                        Location:
                                    </span>{' '}
                                    <span className="text-gray-900 font-medium">
                                        {formData.selectedStall?.startsWith(
                                            'gym_',
                                        )
                                            ? 'Public Gymnasium'
                                            : formData.selectedStall?.startsWith(
                                                    'terminal_',
                                                )
                                              ? 'Bus Terminal'
                                              : formData.selectedStall
                                                ? 'Public Market'
                                                : '—'}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-gray-500">
                                        Stall ID/Name:
                                    </span>{' '}
                                    <span className="text-gray-900 font-medium">
                                        {formData.selectedStall
                                            ? stalls.find(
                                                  (s) =>
                                                      s.id ===
                                                      formData.selectedStall,
                                              )?.name ||
                                              formData.selectedStall
                                                  .replace('gym_', 'Stall ')
                                                  .replace('_', ' ')
                                            : '—'}
                                    </span>
                                </div>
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
