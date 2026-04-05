import { Input } from '@headlessui/react';
import { ArrowLeftFromLine, Phone, UserPlus } from 'lucide-react';

import InputError from '@/components/input-error';
import { LocationDropdown } from '@/components/LocationDropdown';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

interface RegisterContactProps {
    errors: Record<string, string>;
    phone: string;
    phoneError: string;
    handlePhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    selectedRegion: string;
    selectedProvince: string;
    selectedCity: string;
    selectedBarangay: string;
    regions: Array<{ code: string; name: string }>; // ← Changed from value/label to code/name
    provinces: Array<{ code: string; name: string }>; // ← Changed from value/label to code/name
    cities: Array<{ code: string; name: string }>; // ← Changed from value/label to code/name
    barangays: Array<{ code: string; name: string }>; // ← Changed from value/label to code/name
    handleRegionChange: (value: string) => void;
    handleProvinceChange: (value: string) => void;
    handleCityChange: (value: string) => void;
    handleBarangayChange: (value: string) => void;
    completeAddress: () => string;
    prevStep: () => void;
    processing: boolean;
}

export default function RegisterContact({
    errors,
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
    processing,
}: RegisterContactProps) {
    return (
        <section
            className="space-y-4"
            aria-labelledby="contact-location-heading"
        >
            <div className="space-y-3">
                <section
                    className="relative"
                    aria-labelledby="contact-info-heading"
                >
                    <h3 id="contact-info-heading" className="sr-only">
                        Contact Information
                    </h3>
                    <Label
                        htmlFor="phone_number"
                        className="text-xs font-medium text-slate-700 mb-1 block"
                    >
                        Phone Number (PH)
                    </Label>
                    <div className="relative w-full">
                        <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                            <Phone className="h-4 w-4 text-blue-400" />
                        </span>
                        <Input
                            id="contact_number"
                            type="tel"
                            name="contact_number"
                            value={phone}
                            onChange={handlePhoneChange}
                            placeholder="0912-345-6789"
                            className="h-10 text-sm border border-gray-300 focus:border-blue-400 pl-9 w-full rounded-md"
                            required
                            tabIndex={1}
                            maxLength={13}
                        />
                    </div>

                    {phoneError && (
                        <p className="text-red-500 text-xs mt-1">
                            {phoneError}
                        </p>
                    )}
                    <InputError message={errors.contact_number} />
                </section>

                <section
                    className="space-y-3"
                    aria-labelledby="location-info-heading"
                >
                    <h3 id="location-info-heading" className="sr-only">
                        Location Information
                    </h3>

                    <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
                        <LocationDropdown
                            label="Region"
                            value={selectedRegion}
                            onChange={handleRegionChange}
                            options={regions}
                            placeholder="Select Region"
                            tabIndex={3}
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

                    <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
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

            <footer className="grid grid-cols-2 gap-3 pt-4">
                <Button
                    type="button"
                    onClick={prevStep}
                    variant="outline"
                    className="w-full rounded-md border-1 border-blue-400 hover:bg-blue-700 h-8 text-sm cursor-pointer"
                    tabIndex={5}
                >
                    <ArrowLeftFromLine className="mr-1 h-4 w-4" />
                    Previous
                </Button>
                <Button
                    type="submit"
                    className="w-full rounded-md bg-blue-600 text-white hover:bg-blue-700 h-8 text-sm cursor-pointer"
                    tabIndex={6}
                    disabled={processing}
                >
                    {processing && <Spinner className="mr-1 h-4 w-4" />}
                    Create Account
                    <UserPlus className="ml-1 h-4 w-4" />
                </Button>

                {/* Processing overlay - aligned with left panel width */}
                {processing && (
                    <div className="fixed top-0 left-0 w-full h-full z-50 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                        <div className="flex flex-col items-center gap-4">
                            <Spinner className="h-16 w-16 text-blue-500" />
                            <div className="text-center space-y-1">
                                <p className="text-white font-semibold text-xl sm:text-2xl">
                                    Creating Account...
                                </p>
                                <p className="text-white/90 text-sm sm:text-md">
                                    Please wait while we set up your account
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </footer>
        </section>
    );
}
