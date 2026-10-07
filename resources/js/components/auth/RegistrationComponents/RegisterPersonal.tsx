import {
    ArrowRightFromLine,
    Briefcase,
    Calendar,
    User,
    VenusAndMars,
    X,
} from 'lucide-react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterPersonalProps {
    errors: Record<string, string>;
    formData: {
        first_name: string;
        middle_name?: string;
        last_name: string;
        birthdate: string;
        sex: string;
        occupation: string;
    };
    formErrors: Record<string, string>;
    handleInputChange: (field: string, value: string) => void;
    nextStep: () => void;
}

export default function RegisterPersonal({
    errors,
    formData,
    formErrors,
    handleInputChange,
    nextStep,
}: RegisterPersonalProps) {
    const hasError = (field: string) => {
        return !!(formErrors[field] || errors[field]);
    };

    const calculateAge = (dateString: string): number | null => {
        if (!dateString) return null;
        const birthDate = new Date(dateString);
        if (isNaN(birthDate.getTime())) return null;
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age >= 0 ? age : null;
    };

    const currentAge = calculateAge(formData.birthdate);

    return (
        <section
            className="space-y-2.5 sm:space-y-3"
            aria-labelledby="personal-info-heading"
        >
            <h2 id="personal-info-heading" className="sr-only">
                Personal Information Form
            </h2>

            <div className="space-y-2.5 sm:space-y-3">
                {/* Identity Information Section */}
                <section aria-labelledby="identity-section-heading">
                    <h3 id="identity-section-heading" className="sr-only">
                        Personal Information
                    </h3>
                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-[1fr_80px_1fr]">
                        <div className="relative">
                            <Label
                                htmlFor="first_name"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
                            >
                                First Name
                            </Label>

                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                    <User className="h-4 w-4 text-blue-500" />
                                </span>

                                <Input
                                    id="first_name"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'first_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    tabIndex={1}
                                    autoComplete="first_name"
                                    placeholder="Enter first name"
                                    className={`h-9 sm:h-9 text-base sm:text-sm border-blue-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500 focus:border-blue-500 pl-10 pr-3 w-full min-h-[38px] transition-colors ${
                                        hasError('first_name')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                            <InputError
                                message={
                                    errors.first_name || formErrors.first_name
                                }
                                className="mt-1"
                            />
                        </div>

                        <div className="relative">
                            <div className="flex items-center justify-between mb-1">
                                <Label
                                    htmlFor="middle_name"
                                    className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 block truncate"
                                    title="Middle Initial"
                                >
                                    M.I.
                                </Label>
                                <span className="text-[10px] text-slate-400">
                                    Opt
                                </span>
                            </div>

                            <div className="relative">
                                <Input
                                    id="middle_name"
                                    name="middle_name"
                                    value={formData.middle_name || ''}
                                    onChange={(e) => {
                                        const val = e.target.value.toUpperCase();
                                        // Strip everything except English letters
                                        const cleanLetter = val.replace(
                                            /[^A-Z]/g,
                                            '',
                                        );
                                        if (cleanLetter.length > 0) {
                                            handleInputChange(
                                                'middle_name',
                                                cleanLetter.charAt(0) + '.',
                                            );
                                        } else {
                                            handleInputChange(
                                                'middle_name',
                                                '',
                                            );
                                        }
                                    }}
                                    maxLength={2}
                                    tabIndex={2}
                                    autoComplete="additional-name"
                                    placeholder="A."
                                    className={`h-9 sm:h-9 text-center font-normal uppercase tracking-wider text-base sm:text-sm border-blue-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500 focus:border-blue-500 px-2 w-full min-h-[38px] transition-colors ${
                                        hasError('middle_name')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                            <InputError
                                message={
                                    errors.middle_name || formErrors.middle_name
                                }
                                className="mt-1"
                            />
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="last_name"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
                            >
                                Last Name
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                    <User className="h-4 w-4 text-blue-500" />
                                </span>
                                <Input
                                    id="last_name"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'last_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    tabIndex={3}
                                    autoComplete="last_name"
                                    placeholder="Enter last name"
                                    className={`h-9 sm:h-9 text-base sm:text-sm border-blue-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500 focus:border-blue-500 pl-10 pr-3 w-full min-h-[38px] transition-colors ${
                                        hasError('last_name')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                            <InputError
                                message={
                                    errors.last_name || formErrors.last_name
                                }
                                className="mt-1"
                            />
                        </div>
                    </div>
                </section>

                {/* Demographics Section */}
                <section aria-labelledby="demographics-section-heading">
                    <h3 id="demographics-section-heading" className="sr-only">
                        Demographics
                    </h3>
                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2">
                        <div className="relative">
                            <div className="flex items-center justify-between mb-1">
                                <Label
                                    htmlFor="birthdate"
                                    className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300"
                                >
                                    Birthdate
                                </Label>
                                {formData.birthdate && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleInputChange('birthdate', '')
                                        }
                                        className="text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 transition-colors"
                                        aria-label="Clear birthdate"
                                    >
                                        <X className="h-3 w-3" />
                                        <span>Clear</span>
                                    </button>
                                )}
                            </div>

                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                    <Calendar className="h-4 w-4 text-blue-500" />
                                </span>

                                <Input
                                    id="birthdate"
                                    type="date"
                                    name="birthdate"
                                    value={formData.birthdate}
                                    max={new Date().toISOString().split('T')[0]}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'birthdate',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={`h-9 sm:h-9 text-base sm:text-sm border-blue-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500 focus:border-blue-500 pl-10 pr-9 w-full min-h-[38px] bg-white dark:bg-[#0F111A] text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark] transition-colors ${
                                        hasError('birthdate')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                            : ''
                                    }`}
                                />

                                {formData.birthdate && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleInputChange('birthdate', '')
                                        }
                                        title="Clear birthdate"
                                        aria-label="Clear birthdate"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-hidden transition-colors"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            <div className="flex items-center justify-between text-[11px] mt-0.5 text-slate-500 dark:text-slate-400">
                                <span>Must be at least 18 years old</span>
                                {currentAge !== null && (
                                    <span
                                        className={`font-semibold ${
                                            currentAge >= 18
                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                : 'text-amber-600 dark:text-amber-400'
                                        }`}
                                    >
                                        Age: {currentAge}{' '}
                                        {currentAge < 18 ? '(Underage)' : ''}
                                    </span>
                                )}
                            </div>

                            <InputError
                                message={
                                    errors.birthdate || formErrors.birthdate
                                }
                                className="mt-1"
                            />
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="sex"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
                            >
                                Sex
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                    <VenusAndMars
                                        className="h-4 w-4 text-blue-500"
                                        strokeWidth={2}
                                    />
                                </span>
                                <select
                                    id="sex"
                                    name="sex"
                                    value={formData.sex}
                                    onChange={(e) =>
                                        handleInputChange('sex', e.target.value)
                                    }
                                    required
                                    className={`h-9 sm:h-9 text-base sm:text-sm border border-blue-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500 focus:border-blue-500 pl-10 pr-3 w-full rounded-md bg-white dark:bg-[#0F111A] dark:text-white min-h-[38px] transition-colors ${
                                        hasError('sex')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                            : ''
                                    }`}
                                >
                                    <option value="">Select sex</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                            <InputError
                                message={errors.sex || formErrors.sex}
                                className="mt-1"
                            />
                        </div>
                    </div>
                </section>

                {/* Occupation Section */}
                <div className="relative">
                    <Label
                        htmlFor="occupation"
                        className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
                    >
                        Occupation
                    </Label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                            <Briefcase className="h-4 w-4 text-blue-500" />
                        </span>
                        <Input
                            id="occupation"
                            name="occupation"
                            value={formData.occupation}
                            onChange={(e) =>
                                handleInputChange('occupation', e.target.value)
                            }
                            required
                            placeholder="e.g. Fish Vendor, Meat Vendor, Retailer"
                            className={`h-9 sm:h-9 text-base sm:text-sm border-blue-200 hover:border-blue-300 dark:border-slate-700 dark:hover:border-blue-500 focus:border-blue-500 pl-10 min-h-[38px] transition-colors ${
                                hasError('occupation')
                                    ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                    : ''
                            }`}
                        />
                    </div>
                    <InputError
                        message={errors.occupation || formErrors.occupation}
                        className="mt-1"
                    />
                </div>
            </div>

            <footer className="pt-2.5 sm:pt-3">
                <Button
                    type="button"
                    onClick={nextStep}
                    className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.99] h-9.5 sm:h-9.5 min-h-[38px] text-sm font-semibold cursor-pointer shadow-xs hover:shadow-md transition-all duration-150"
                    tabIndex={6}
                >
                    <span>Next Step</span>
                    <ArrowRightFromLine className="ml-1.5 h-4 w-4" />
                </Button>
            </footer>
        </section>
    );
}
