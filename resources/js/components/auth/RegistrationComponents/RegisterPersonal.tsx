import {
    ArrowRightFromLine,
    Briefcase,
    Calendar,
    User,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';

interface RegisterPersonalProps {
    errors: Record<string, string>;
    formData: {
        first_name: string;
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
    const [visualErrors, setVisualErrors] = useState<Record<string, boolean>>(
        {},
    );
    const [hasSubmitted, setHasSubmitted] = useState(false);

    // Show toast notifications only on submission and set visual errors
    useEffect(() => {
        if (!hasSubmitted) return;

        const step1Fields = [
            'first_name',
            'last_name',
            'birthdate',
            'sex',
            'occupation',
        ];
        const allErrors = { ...formErrors, ...errors };
        const errorEntries = Object.entries(allErrors).filter(
            ([field, message]) => step1Fields.includes(field) && message,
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
    }, [formErrors, errors, hasSubmitted]);

    const hasError = (field: string) => {
        return !!(formErrors[field] || errors[field] || visualErrors[field]);
    };

    const handleInputChangeWithClear = (field: string, value: string) => {
        handleInputChange(field, value);

        if (visualErrors[field]) {
            setVisualErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    return (
        <section className="space-y-2.5 sm:space-y-3">
            <div className="space-y-3 sm:space-y-3.5">
                <section
                    className="space-y-1.5"
                    aria-labelledby="identity-section-heading"
                >
                    <h3 id="identity-section-heading" className="sr-only">
                        Personal Information
                    </h3>
                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2">
                        <div className="relative">
                            <Label
                                htmlFor="first_name"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-0.5 block"
                            >
                                First Name
                            </Label>

                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <User className="h-3.5 w-3.5 text-blue-400" />
                                </span>

                                <Input
                                    id="first_name"
                                    name="first_name"
                                    value={formData.first_name}
                                    onChange={(e) =>
                                        handleInputChangeWithClear(
                                            'first_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    tabIndex={1}
                                    autoComplete="first_name"
                                    placeholder="Enter your first name"
                                    className={`h-8 sm:h-8.5 text-xs sm:text-sm border-blue-200 focus:border-blue-400 pl-9 pr-8 w-full ${
                                        hasError('first_name')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                            <InputError message={errors.first_name || formErrors.first_name} className="mt-1" />
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="last_name"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-0.5 block"
                            >
                                Last Name
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <User className="h-3.5 w-3.5 text-blue-400" />
                                </span>
                                <Input
                                    id="last_name"
                                    name="last_name"
                                    value={formData.last_name}
                                    onChange={(e) =>
                                        handleInputChangeWithClear(
                                            'last_name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    tabIndex={2}
                                    autoComplete="last_name"
                                    placeholder="Enter your last name"
                                    className={`h-8 sm:h-8.5 text-xs sm:text-sm border-blue-200 focus:border-blue-400 pl-9 pr-8 w-full ${
                                        hasError('last_name')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                            <InputError message={errors.last_name || formErrors.last_name} className="mt-1" />
                        </div>
                    </div>
                </section>

                <section
                    className="space-y-2"
                    aria-labelledby="demographics-section-heading"
                >
                    <h3 id="demographics-section-heading" className="sr-only">
                        Demographics
                    </h3>
                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2">
                        <div className="relative">
                            <Label
                                htmlFor="birthdate"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-0.5 block"
                            >
                                Birthdate
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <Calendar className="h-3.5 w-3.5 text-blue-400" />
                                </span>
                                <Input
                                    id="birthdate"
                                    type="date"
                                    name="birthdate"
                                    value={formData.birthdate}
                                    onChange={(e) =>
                                        handleInputChangeWithClear(
                                            'birthdate',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={`h-8 sm:h-8.5 text-xs sm:text-sm border-blue-200 focus:border-blue-400 pl-9 w-full ${
                                        hasError('birthdate')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                            <InputError message={errors.birthdate || formErrors.birthdate} className="mt-1" />
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="sex"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-0.5 block"
                            >
                                Sex
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <Users className="h-3.5 w-3.5 text-blue-400" />
                                </span>
                                <select
                                    id="sex"
                                    name="sex"
                                    value={formData.sex}
                                    onChange={(e) =>
                                        handleInputChangeWithClear(
                                            'sex',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className={`h-8 sm:h-8.5 text-xs sm:text-sm border border-blue-200 focus:border-blue-400 pl-9 pr-3 w-full rounded-md bg-white dark:bg-[#0F111A] dark:text-white ${
                                        hasError('sex')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                >
                                    <option value="">Select sex</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                </select>
                            </div>
                            <InputError message={errors.sex || formErrors.sex} className="mt-1" />
                        </div>
                    </div>

                    <div className="relative">
                        <Label
                            htmlFor="occupation"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-0.5 block"
                        >
                            Occupation
                        </Label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                <Briefcase className="h-3.5 w-3.5 text-blue-400" />
                            </span>
                            <Input
                                id="occupation"
                                name="occupation"
                                value={formData.occupation}
                                onChange={(e) =>
                                    handleInputChangeWithClear(
                                        'occupation',
                                        e.target.value,
                                    )
                                }
                                required
                                placeholder="e.g. Vendor, Farmer, etc."
                                className={`h-8 sm:h-8.5 text-xs sm:text-sm border-blue-200 focus:border-blue-400 pl-9 ${
                                    hasError('occupation')
                                        ? 'border-red-500 focus:border-red-500'
                                        : ''
                                }`}
                            />
                        </div>
                        <InputError message={errors.occupation || formErrors.occupation} className="mt-1" />
                    </div>
                </section>
            </div>

            <footer className="pt-2 sm:pt-2.5">
                <Button
                    type="button"
                    onClick={() => {
                        setHasSubmitted(true);
                        nextStep();
                    }}
                    className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700 h-8.5 sm:h-9 text-xs sm:text-sm font-semibold cursor-pointer shadow-2xs transition-colors"
                    tabIndex={6}
                >
                    <span>Next Step</span>
                    <ArrowRightFromLine className="ml-1.5 h-3.5 w-3.5" />
                </Button>
            </footer>
        </section>
    );
}
