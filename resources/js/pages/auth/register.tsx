import { Head } from '@inertiajs/react';
import { Lock, MapPin, User } from 'lucide-react';
import { useState } from 'react';

import RegisterAccount from '@/components/auth/RegistrationComponents/RegisterAccount';
import RegisterContact from '@/components/auth/RegistrationComponents/RegisterContact';
import RegisterPersonal from '@/components/auth/RegistrationComponents/RegisterPersonal';
import TextLink from '@/components/text-link';
import { useRegisterForm } from '@/hooks/RegisterHooks/useRegisterForm';
import AuthSplitLayout from '@/layouts/auth/auth-split-layout';
import { login } from '@/routes';

export default function Register() {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [serverErrors, setServerErrors] = useState<Record<string, string>>(
        {},
    );

    const {
        currentStep,
        nextStep,
        prevStep,
        showPassword,
        setShowPassword,
        showConfirmPassword,
        setShowConfirmPassword,
        phone,
        phoneError,
        handlePhoneChange,
        handleSubmit,
        processing,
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
        formData,
        formErrors,
        handleInputChange,
    } = useRegisterForm();

    return (
        <AuthSplitLayout title="Create Account">
            <Head title="Register" />

            {/* Register form */}
            <form onSubmit={handleSubmit} className="relative">
                {/* Step 1: Personal Information */}
                {currentStep === 1 && (
                    <section aria-labelledby="step1-heading">
                        <h2 id="step1-heading" className="sr-only">
                            Step 1: Personal Information
                        </h2>
                        <div className="space-y-2 mb-4">
                            <label className="flex items-center text-sm sm:text-sm font-md text-slate-900">
                                <User className="mr-2 h-4 w-4 text-blue-600" />
                                Personal Information
                            </label>
                            <hr className="border-blue-400" />
                        </div>
                        <RegisterPersonal
                            errors={serverErrors}
                            formData={formData}
                            formErrors={formErrors}
                            handleInputChange={handleInputChange}
                            nextStep={nextStep}
                        />
                    </section>
                )}

                {/* Step 2: Contact & Location */}
                {currentStep === 2 && (
                    <section aria-labelledby="step2-heading">
                        <h2 id="step2-heading" className="sr-only">
                            Step 2: Contact & Location
                        </h2>
                        <div className="space-y-2 mb-4">
                            <label className="flex items-center text-sm sm:text-sm font-md text-slate-900">
                                <MapPin className="mr-2 h-4 w-4 text-blue-600" />
                                Contact & Location
                            </label>
                            <hr className="border-blue-400" />
                        </div>
                        <RegisterContact
                            errors={serverErrors}
                            formData={formData}
                            formErrors={formErrors}
                            handleInputChange={handleInputChange}
                            phone={phone}
                            phoneError={phoneError}
                            handlePhoneChange={handlePhoneChange}
                            selectedRegion={selectedRegion}
                            selectedProvince={selectedProvince}
                            selectedCity={selectedCity}
                            selectedBarangay={selectedBarangay}
                            regions={regions}
                            provinces={provinces}
                            cities={cities}
                            barangays={barangays}
                            handleRegionChange={handleRegionChange}
                            handleProvinceChange={handleProvinceChange}
                            handleCityChange={handleCityChange}
                            handleBarangayChange={handleBarangayChange}
                            completeAddress={completeAddress}
                            prevStep={prevStep}
                            nextStep={nextStep}
                        />
                    </section>
                )}

                {/* Step 3: Account Setup */}
                {currentStep === 3 && (
                    <section aria-labelledby="step3-heading">
                        <h2 id="step3-heading" className="sr-only">
                            Step 3: Account Setup
                        </h2>
                        <div className="space-y-2 mb-4">
                            <label className="flex items-center text-sm sm:text-sm font-md text-slate-900">
                                <Lock className="mr-2 h-4 w-4 text-blue-600" />
                                Account Setup
                            </label>
                            <hr className="border-blue-400" />
                        </div>
                        <RegisterAccount
                            errors={serverErrors}
                            formData={formData}
                            formErrors={formErrors}
                            handleInputChange={handleInputChange}
                            showPassword={showPassword}
                            setShowPassword={setShowPassword}
                            showConfirmPassword={showConfirmPassword}
                            setShowConfirmPassword={setShowConfirmPassword}
                            prevStep={prevStep}
                            processing={processing}
                        />
                    </section>
                )}

                {/* Footer Link */}
                <div className="text-center text-xs sm:text-sm text-slate-500 pt-4">
                    Already have an account?{' '}
                    <TextLink
                        href={login()}
                        className="text-blue-400 hover:text-blue-500 font-medium"
                        tabIndex={10}
                    >
                        Log in
                    </TextLink>
                </div>
            </form>
        </AuthSplitLayout>
    );
}
