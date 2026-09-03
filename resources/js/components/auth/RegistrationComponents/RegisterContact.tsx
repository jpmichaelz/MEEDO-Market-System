import { Input } from '@headlessui/react';
import {
    ArrowLeftFromLine,
    ArrowRightFromLine,
    Mail,
    Phone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { LocationDropdown } from '@/components/LocationDropdown';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface RegisterContactProps {
    errors: Record<string, string>;
    formData: {
        email: string;
    };
    formErrors: Record<string, string>;
    handleInputChange: (field: string, value: string) => void;
    phone: string;
    phoneError: string;
    handlePhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    selectedRegion: string;
    selectedProvince: string;
    selectedCity: string;
    selectedBarangay: string;
    regions: Array<{ code: string; name: string }>;
    provinces: Array<{ code: string; name: string }>;
    cities: Array<{ code: string; name: string }>;
    barangays: Array<{ code: string; name: string }>;
    handleRegionChange: (value: string) => void;
    handleProvinceChange: (value: string) => void;
    handleCityChange: (value: string) => void;
    handleBarangayChange: (value: string) => void;
    completeAddress: () => string;
    prevStep: () => void;
    nextStep: () => void;
    isLoadingLocations?: boolean;
}

export default function RegisterContact({
    errors,
    formData,
    formErrors,
    handleInputChange,
    phone,
    phoneError,
    handlePhoneChange,
    selectedRegion,
    selectedProvince,
    selectedCity,
    selectedBarangay,
    regions,
    provinces,
    cities,
    barangays,
    handleRegionChange,
    handleProvinceChange,
    handleCityChange,
    handleBarangayChange,
    completeAddress,
    prevStep,
    nextStep,
    isLoadingLocations = false,
}: RegisterContactProps) {
    const [visualErrors, setVisualErrors] = useState<Record<string, boolean>>(
        {},
    );
    const [hasSubmitted, setHasSubmitted] = useState(false);

    // Show toast notifications only on submission and set visual errors
    useEffect(() => {
        if (!hasSubmitted) return;

        const allErrors = {
            email: formErrors.email || errors.email,
            phone: phoneError || errors.contact_number,
        };
        const errorEntries = Object.entries(allErrors).filter(
            ([, message]) => message,
        );

        if (errorEntries.length > 0) {
            const errorMessages = errorEntries.map(([field, message]) => {
                const fieldName = field
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (l) => l.toUpperCase());
                return `${fieldName}: ${message}`;
            });

            toast.error(errorMessages.join('\n'), {
                duration: 5000,
            });

            const newVisualErrors: Record<string, boolean> = {};
            errorEntries.forEach(([field]) => {
                newVisualErrors[field] = true;
            });

            const visualTimer = setTimeout(() => {
                setVisualErrors(newVisualErrors);
            }, 0);

            const timer = setTimeout(() => {
                setVisualErrors({});
            }, 3000);

            return () => {
                clearTimeout(visualTimer);
                clearTimeout(timer);
            };
        }
    }, [formErrors, errors, phoneError, hasSubmitted]);

    const hasError = (field: string) => {
        if (field === 'email') {
            return !!(formErrors.email || errors.email || visualErrors.email);
        }
        if (field === 'phone') {
            return !!(
                phoneError ||
                errors.contact_number ||
                visualErrors.phone
            );
        }
        return false;
    };

    const handleEmailChangeWithClear = (value: string) => {
        handleInputChange('email', value);
        if (visualErrors.email) {
            setVisualErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors.email;
                return newErrors;
            });
        }
    };

    return (
        <section
            className="space-y-3.5 sm:space-y-4"
            aria-labelledby="contact-location-heading"
        >
            <div className="space-y-3.5 sm:space-y-4">
                {/* Email Address */}
                <section className="relative">
                    <Label
                        htmlFor="email"
                        className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block"
                    >
                        Email Address
                    </Label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                            <Mail className="h-4 w-4 text-blue-500" />
                        </span>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={(e) =>
                                handleEmailChangeWithClear(e.target.value)
                            }
                            required
                            tabIndex={1}
                            autoComplete="email"
                            placeholder="email@example.com"
                            className={`h-10 sm:h-9.5 text-base sm:text-sm border pl-10 pr-3 w-full rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 dark:bg-[#0F111A] dark:text-white min-h-[42px] ${
                                hasError('email')
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                    : 'border-blue-200 dark:border-gray-700 focus:border-blue-400'
                            }`}
                        />
                    </div>
                    <InputError message={errors.email || formErrors.email} className="mt-1" />
                </section>

                {/* Phone Number */}
                <section
                    className="relative"
                    aria-labelledby="contact-info-heading"
                >
                    <h3 id="contact-info-heading" className="sr-only">
                        Contact Information
                    </h3>
                    <Label
                        htmlFor="contact_number"
                        className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block"
                    >
                        Phone Number (PH)
                    </Label>
                    <div className="relative w-full">
                        <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                            <Phone className="h-4 w-4 text-blue-500" />
                        </span>
                        <Input
                            id="contact_number"
                            type="tel"
                            name="contact_number"
                            value={phone}
                            onChange={handlePhoneChange}
                            placeholder="0912-345-6789"
                            className={`h-10 sm:h-9.5 text-base sm:text-sm border pl-10 w-full rounded-md focus:outline-none focus:ring-1 min-h-[42px] ${
                                hasError('phone')
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-blue-200 dark:border-gray-700 focus:border-blue-400'
                            }`}
                            required
                            tabIndex={2}
                            maxLength={13}
                        />
                    </div>

                    {phoneError && (
                        <p className="text-red-500 text-[11px] mt-0.5">
                            {phoneError}
                        </p>
                    )}
                    <InputError message={errors.contact_number} className="mt-1" />
                </section>

                <section
                    className="space-y-3.5 sm:space-y-4"
                    aria-labelledby="location-info-heading"
                >
                    <h3 id="location-info-heading" className="sr-only">
                        Location Information
                    </h3>

                    <div className="grid gap-3 sm:gap-3.5 grid-cols-1 sm:grid-cols-2">
                        <LocationDropdown
                            label="Region"
                            value={selectedRegion}
                            onChange={handleRegionChange}
                            options={regions}
                            placeholder="Select Region"
                            tabIndex={3}
                            isLoading={isLoadingLocations}
                        />

                        <LocationDropdown
                            label="Province"
                            value={selectedProvince}
                            onChange={handleProvinceChange}
                            options={provinces}
                            placeholder="Select Province"
                            disabled={!selectedRegion}
                            tabIndex={4}
                        />
                    </div>

                    <div className="grid gap-3 sm:gap-3.5 grid-cols-1 sm:grid-cols-2">
                        <LocationDropdown
                            label="City/Municipality"
                            value={selectedCity}
                            onChange={handleCityChange}
                            options={cities}
                            placeholder="Select City/Municipality"
                            disabled={!selectedProvince}
                            tabIndex={5}
                        />

                        <LocationDropdown
                            label="Barangay"
                            value={selectedBarangay}
                            onChange={handleBarangayChange}
                            options={barangays}
                            placeholder="Select Barangay"
                            disabled={!selectedCity}
                            tabIndex={6}
                        />
                    </div>
                </section>
            </div>

            {/* Hidden field for complete address */}
            <input type="hidden" name="address" value={completeAddress()} />

            <footer className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-2.5 sm:pt-3">
                <Button
                    type="button"
                    onClick={prevStep}
                    variant="outline"
                    className="w-full rounded-lg border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 h-11 sm:h-10.5 min-h-[46px] text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                    tabIndex={7}
                >
                    <ArrowLeftFromLine className="mr-1.5 h-4 w-4" />
                    <span>Previous</span>
                </Button>
                <Button
                    type="button"
                    onClick={() => {
                        setHasSubmitted(true);
                        nextStep();
                    }}
                    className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700 h-11 sm:h-10.5 min-h-[46px] text-xs sm:text-sm font-semibold cursor-pointer shadow-xs transition-colors"
                    tabIndex={8}
                >
                    <span>Next Step</span>
                    <ArrowRightFromLine className="ml-1.5 h-4 w-4" />
                </Button>
            </footer>
        </section>
    );
}
