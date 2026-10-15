import { Head } from '@inertiajs/react';
import { Check, FileImage, Lock, MapPin, User } from 'lucide-react';

import RegisterAccount from '@/components/auth/RegistrationComponents/RegisterAccount';
import RegisterContact from '@/components/auth/RegistrationComponents/RegisterContact';
import RegisterLoiUpload from '@/components/auth/RegistrationComponents/RegisterLoiUpload';
import RegisterPersonal from '@/components/auth/RegistrationComponents/RegisterPersonal';
import TextLink from '@/components/text-link';
import { useRegisterForm } from '@/hooks/RegisterHooks/useRegisterForm';
import AuthSplitLayout from '@/layouts/auth/auth-split-layout';
import { login } from '@/routes';

const steps = [
    { id: 1, name: 'Personal Info', shortName: 'Personal' },
    { id: 2, name: 'Contact & Address', shortName: 'Contact' },
    { id: 3, name: 'Letter of Intent', shortName: 'Intent Letter' },
    { id: 4, name: 'Account Setup', shortName: 'Account' },
];

export default function Register() {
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
        loiFile,
        loiFileName,
        loiError,
        handleLoiFileChange,
        isLoadingLocations,
        serverErrors,
        lockoutSeconds,
    } = useRegisterForm();

    return (
        <AuthSplitLayout title="Create Vendor Account">
            <Head title="Register" />

            {/* Visual Step Progress Stepper with Step Counter */}
            <div className="mb-3.5 sm:mb-4 lg:mb-3.5 shrink-0 space-y-1.5 lg:space-y-1">
                <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Registration Progress
                    </span>
                    <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full border border-blue-200/60 dark:border-blue-800/60">
                        Step {currentStep} of {steps.length}
                    </span>
                </div>

                <div className="flex items-center justify-between relative px-1 sm:px-2 pt-0.5">
                    <div className="absolute left-6 right-6 top-3.5 sm:top-4 -translate-y-1/2 h-0.5 bg-slate-200 dark:bg-slate-800 -z-0" />
                    {steps.map((s) => {
                        const isCompleted = currentStep > s.id;
                        const isCurrent = currentStep === s.id;
                        return (
                            <div
                                key={s.id}
                                className="relative z-10 flex flex-col items-center gap-0.5 sm:gap-1 bg-background px-1"
                            >
                                <div
                                    className={`flex h-6.5 w-6.5 sm:h-7.5 sm:w-7.5 items-center justify-center rounded-full text-xs font-semibold transition-all ${
                                        isCompleted
                                            ? 'bg-blue-600 text-white shadow-2xs'
                                            : isCurrent
                                              ? 'bg-blue-600 text-white ring-2.5 ring-blue-100 dark:ring-blue-950 shadow-xs'
                                              : 'bg-slate-100 text-slate-400 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-500'
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                    ) : (
                                        s.id
                                    )}
                                </div>
                                <span
                                    className={`text-[10px] sm:text-[10.5px] font-medium transition-colors text-center ${
                                        isCurrent || isCompleted
                                            ? 'text-slate-900 font-bold dark:text-slate-100'
                                            : 'text-slate-400 dark:text-slate-500'
                                    }`}
                                >
                                    <span className="sm:hidden">
                                        {s.shortName}
                                    </span>
                                    <span className="hidden sm:inline">
                                        {s.name}
                                    </span>
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Register form with balanced margin from stepper */}
            <form
                onSubmit={handleSubmit}
                noValidate
                className="relative mt-2.5 sm:mt-3 lg:mt-2.5"
            >
                {/* Step 1: Personal Information */}
                {currentStep === 1 && (
                    <section aria-labelledby="step1-heading">
                        <h2 id="step1-heading" className="sr-only">
                            Step 1: Personal Information
                        </h2>
                        <div className="space-y-1 mb-2.5 sm:mb-3">
                            <label className="flex items-center text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                                <User className="mr-1.5 h-3.5 w-3.5 text-blue-600" />
                                Personal Information
                            </label>
                            <hr className="border-blue-500/30" />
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
                        <div className="space-y-1 mb-2.5 sm:mb-3">
                            <label className="flex items-center text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                                <MapPin className="mr-1.5 h-3.5 w-3.5 text-blue-600" />
                                Contact & Location
                            </label>
                            <hr className="border-blue-500/30" />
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
                            isLoadingLocations={isLoadingLocations}
                        />
                    </section>
                )}

                {/* Step 3: LOI Upload */}
                <section
                    aria-labelledby="step3-heading"
                    className={currentStep === 3 ? '' : 'hidden'}
                >
                    <h2 id="step3-heading" className="sr-only">
                        Step 3: Letter of Intent Upload
                    </h2>
                    <div className="space-y-1 mb-2.5 sm:mb-3">
                        <label className="flex items-center text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                            <FileImage className="mr-1.5 h-3.5 w-3.5 text-blue-600" />
                            Letter of Intent (LOI) Upload
                        </label>
                        <hr className="border-blue-500/30" />
                    </div>
                    <RegisterLoiUpload
                        loiFile={loiFile}
                        loiFileName={loiFileName}
                        onLoiFileChange={handleLoiFileChange}
                        loiError={loiError || serverErrors.loi_file}
                        prevStep={prevStep}
                        nextStep={nextStep}
                    />
                </section>

                {/* Step 4: Account Setup */}
                {currentStep === 4 && (
                    <section aria-labelledby="step4-heading">
                        <h2 id="step4-heading" className="sr-only">
                            Step 4: Account Setup
                        </h2>
                        <div className="space-y-1 mb-2.5 sm:mb-3">
                            <label className="flex items-center text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                                <Lock className="mr-1.5 h-3.5 w-3.5 text-blue-600" />
                                Account Setup
                            </label>
                            <hr className="border-blue-500/30" />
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
                            lockoutSeconds={lockoutSeconds}
                        />
                    </section>
                )}

                {/* Footer Link */}
                <div className="text-center text-xs text-slate-500 pt-2.5 sm:pt-3 lg:pt-2.5 shrink-0">
                    Already have an account?{' '}
                    <TextLink
                        href={login()}
                        prefetch
                        className="text-blue-600 hover:text-blue-700 font-semibold"
                    >
                        Log in
                    </TextLink>
                </div>
            </form>
        </AuthSplitLayout>
    );
}
