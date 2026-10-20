import { Input } from '@headlessui/react';
import {
    ArrowLeftFromLine,
    ArrowRightFromLine,
    Mail,
    Phone,
} from 'lucide-react';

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
    regions: any[];
    provinces: any[];
    cities: any[];
    barangays: any[];
    handleRegionChange: (code: string) => void;
    handleProvinceChange: (code: string) => void;
    handleCityChange: (code: string) => void;
    handleBarangayChange: (code: string) => void;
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
    const hasError = (field: string) => {
        if (field === 'email') {
            return !!(formErrors.email || errors.email);
        }
        if (field === 'phone') {
            return !!(phoneError || errors.contact_number);
        }
        return false;
    };

    return (
        <section
            className="space-y-2.5 sm:space-y-3"
            aria-labelledby="contact-location-heading"
        >
            <div className="space-y-2.5 sm:space-y-3">
                {/* Email Address */}
                <section className="relative">
                    <Label
                        htmlFor="email"
                        className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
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
                                handleInputChange('email', e.target.value)
                            }
                            required
                            autoComplete="email"
                            aria-invalid={hasError('email')}
                            aria-describedby={hasError('email') ? 'email-error' : undefined}
                            placeholder="email@example.com"
                            className={`h-9 sm:h-9 text-base sm:text-sm border pl-10 pr-3 w-full rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400 dark:bg-[#0F111A] dark:text-white min-h-[38px] transition-colors ${
                                hasError('email')
                                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                                    : 'border-slate-400 hover:border-blue-500 dark:border-slate-500 dark:hover:border-blue-500 focus:border-blue-500'
                            }`}
                        />
                    </div>
                    <InputError id="email-error" message={errors.email || formErrors.email} className="mt-1" />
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
                        className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
                    >
                        Phone Number (PH){' '}
                        <span className="text-rose-500 font-bold" aria-hidden="true">
                            *
                        </span>
                        <span className="sr-only"> (required)</span>
                    </Label>
                    <div className="relative w-full">
                        <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                            <Phone className="h-4 w-4 text-blue-500" />
                        </span>
                        <Input
                            id="contact_number"
                            type="tel"
                            name="contact_number"
                            autoComplete="tel"
                            value={phone}
                            onChange={handlePhoneChange}
                            aria-required="true"
                            aria-invalid={hasError('phone')}
                            aria-describedby={hasError('phone') ? 'contact-number-error' : undefined}
                            placeholder="0912-345-6789"
                            className={`h-9 sm:h-9 text-base sm:text-sm border pl-10 w-full rounded-md focus:outline-none focus:ring-1 min-h-[38px] transition-colors ${
                                hasError('phone')
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-slate-400 hover:border-blue-500 dark:border-slate-500 dark:hover:border-blue-500 focus:border-blue-500'
                            }`}
                            required
                            maxLength={13}
                        />
                    </div>

                    {phoneError && (
                        <p id="contact-number-error" className="text-red-500 text-[11px] mt-0.5">
                            {phoneError}
                        </p>
                    )}
                    <InputError id={!phoneError ? 'contact-number-error' : undefined} message={errors.contact_number} className="mt-1" />
                </section>

                <section
                    className="space-y-2.5 sm:space-y-3"
                    aria-labelledby="location-info-heading"
                >
                    <h3 id="location-info-heading" className="sr-only">
                        Location Information
                    </h3>

                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2">
                        <LocationDropdown
                            label="Region"
                            value={selectedRegion}
                            onChange={handleRegionChange}
                            options={regions}
                            placeholder="Select Region"
                            isLoading={isLoadingLocations}
                        />

                        <LocationDropdown
                            label="Province"
                            value={selectedProvince}
                            onChange={handleProvinceChange}
                            options={provinces}
                            placeholder="Select Province"
                            disabled={!selectedRegion}
                        />
                    </div>

                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2">
                        <LocationDropdown
                            label="City/Municipality"
                            value={selectedCity}
                            onChange={handleCityChange}
                            options={cities}
                            placeholder="Select City/Municipality"
                            disabled={!selectedProvince}
                        />

                        <LocationDropdown
                            label="Barangay"
                            value={selectedBarangay}
                            onChange={handleBarangayChange}
                            options={barangays}
                            placeholder="Select Barangay"
                            disabled={!selectedCity}
                        />
                    </div>
                </section>
            </div>

            {/* Hidden field for complete address */}
            <input type="hidden" name="address" value={completeAddress()} />

            <footer className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-2.5 sm:pt-3">
                <Button
                    type="button"
                    onClick={prevStep}
                    variant="outline"
                    className="w-full rounded-lg border border-slate-300 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 h-9.5 sm:h-9.5 min-h-[38px] text-xs sm:text-sm font-semibold cursor-pointer active:scale-[0.99] transition-all duration-150"
                >
                    <ArrowLeftFromLine className="mr-1.5 h-4 w-4" />
                    <span>Previous</span>
                </Button>
                <Button
                    type="button"
                    onClick={nextStep}
                    className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.99] h-9.5 sm:h-9.5 min-h-[38px] text-xs sm:text-sm font-semibold cursor-pointer shadow-xs hover:shadow-md transition-all duration-150"
                >
                    <span>Next Step</span>
                    <ArrowRightFromLine className="ml-1.5 h-4 w-4" />
                </Button>
            </footer>
        </section>
    );
}
