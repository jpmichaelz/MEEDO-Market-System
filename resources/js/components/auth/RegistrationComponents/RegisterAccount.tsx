import {
    ArrowLeftFromLine,
    EyeIcon,
    EyeOffIcon,
    Lock,
    UserCircle,
    UserPlus,
} from 'lucide-react';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

interface RegisterAccountProps {
    errors: Record<string, string>;
    formData: {
        username: string;
        password: string;
        password_confirmation: string;
    };
    formErrors: Record<string, string>;
    handleInputChange: (field: string, value: string) => void;
    showPassword: boolean;
    setShowPassword: (show: boolean) => void;
    showConfirmPassword: boolean;
    setShowConfirmPassword: (show: boolean) => void;
    prevStep: () => void;
    processing: boolean;
    lockoutSeconds?: number;
}

export default function RegisterAccount({
    errors,
    formData,
    formErrors,
    handleInputChange,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    prevStep,
    processing,
    lockoutSeconds = 0,
}: RegisterAccountProps) {
    const [visualErrors, setVisualErrors] = useState<Record<string, boolean>>(
        {},
    );
    const [hasSubmitted, setHasSubmitted] = useState(false);

    // Show toast notifications only on submission and set visual errors
    useEffect(() => {
        if (!hasSubmitted) return;

        const step3Fields = ['username', 'password', 'password_confirmation'];
        const allErrors = { ...formErrors, ...errors };
        const errorEntries = Object.entries(allErrors).filter(
            ([field, message]) => step3Fields.includes(field) && message,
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
        <section className="space-y-3.5 sm:space-y-4">
            <div className="space-y-3.5 sm:space-y-4">
                {lockoutSeconds > 0 && (
                    <div
                        className="relative overflow-hidden rounded-xl border border-red-300 bg-red-50/95 p-3 text-red-900 shadow-sm animate-in fade-in zoom-in-95 duration-200 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                        role="alert"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
                                Registration Throttled
                            </h4>
                            <span className="rounded-full bg-red-200/80 px-2 py-0.5 text-[11px] font-bold text-red-800 tabular-nums dark:bg-red-900/80 dark:text-red-200">
                                ⏳ {Math.floor(lockoutSeconds / 60)}:{(lockoutSeconds % 60).toString().padStart(2, '0')}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-red-700/90 leading-relaxed dark:text-red-300/90">
                            Too many registration attempts from this network. Please wait{' '}
                            <span className="font-bold text-red-900 dark:text-red-100 tabular-nums">
                                {Math.floor(lockoutSeconds / 60)}m {(lockoutSeconds % 60).toString().padStart(2, '0')}s
                            </span>{' '}
                            before submitting again.
                        </p>
                    </div>
                )}

                {/* Security Section */}
                <section
                    className="space-y-3.5 sm:space-y-4"
                    aria-labelledby="security-section-heading"
                >
                    <h3 id="security-section-heading" className="sr-only">
                        Security Information
                    </h3>
                    <div className="relative">
                        <Label
                            htmlFor="username"
                            className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block"
                        >
                            Username
                        </Label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                <UserCircle className="h-4 w-4 text-blue-500" />
                            </span>
                            <Input
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={(e) =>
                                    handleInputChangeWithClear(
                                        'username',
                                        e.target.value,
                                    )
                                }
                                required
                                tabIndex={1}
                                autoComplete="username"
                                placeholder="Choose a unique username"
                                className={`h-10 sm:h-9.5 text-base sm:text-sm border-blue-200 focus:border-blue-400 pl-10 min-h-[42px] ${
                                    hasError('username')
                                        ? 'border-red-500 focus:border-red-500'
                                        : ''
                                }`}
                            />
                        </div>
                        <InputError message={errors.username || formErrors.username} className="mt-1" />
                    </div>

                    <div className="space-y-3.5 sm:space-y-4">
                        <div className="relative">
                            <Label
                                htmlFor="password"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block"
                            >
                                Password
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                    <Lock className="h-4 w-4 text-blue-500" />
                                </span>
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={formData.password}
                                    onChange={(e) =>
                                        handleInputChangeWithClear(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    tabIndex={2}
                                    autoComplete="new-password"
                                    placeholder="Create strong password"
                                    className={`h-10 sm:h-9.5 text-base sm:text-sm pr-9 pl-10 border-blue-200 focus:border-blue-400 w-full min-h-[42px] ${
                                        hasError('password')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newValue = !showPassword;
                                        setShowPassword(newValue);
                                        setShowConfirmPassword(newValue);
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer z-10 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    tabIndex={-1}
                                    aria-label={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOffIcon className="h-4 w-4" />
                                    ) : (
                                        <EyeIcon className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            <InputError message={errors.password || formErrors.password} className="mt-1" />
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block"
                            >
                                Confirm Password
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                    <Lock className="h-4 w-4 text-blue-500" />
                                </span>
                                <Input
                                    id="password_confirmation"
                                    type={
                                        showConfirmPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    name="password_confirmation"
                                    value={formData.password_confirmation}
                                    onChange={(e) =>
                                        handleInputChangeWithClear(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    tabIndex={3}
                                    autoComplete="new-password"
                                    placeholder="Confirm password"
                                    className={`h-10 sm:h-9.5 text-base sm:text-sm pr-9 pl-10 border-blue-200 focus:border-blue-400 w-full min-h-[42px] ${
                                        hasError('password_confirmation')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        const newValue = !showConfirmPassword;
                                        setShowPassword(newValue);
                                        setShowConfirmPassword(newValue);
                                    }}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer z-10 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    tabIndex={-1}
                                    aria-label={
                                        showConfirmPassword
                                            ? 'Hide confirm password'
                                            : 'Show confirm password'
                                    }
                                >
                                    {showConfirmPassword ? (
                                        <EyeOffIcon className="h-4 w-4" />
                                    ) : (
                                        <EyeIcon className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            <InputError message={errors.password_confirmation || formErrors.password_confirmation} className="mt-1" />
                        </div>
                    </div>
                </section>
            </div>

            <footer className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-2.5 sm:pt-3">
                <Button
                    type="button"
                    onClick={prevStep}
                    variant="outline"
                    className="w-full rounded-lg border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 h-11 sm:h-10.5 min-h-[46px] text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
                    tabIndex={4}
                >
                    <ArrowLeftFromLine className="mr-1.5 h-4 w-4" />
                    <span>Previous</span>
                </Button>
                <Button
                    type="submit"
                    onClick={() => setHasSubmitted(true)}
                    className={`w-full rounded-lg h-11 sm:h-10.5 min-h-[46px] text-xs sm:text-sm font-semibold shadow-xs transition-colors ${
                        lockoutSeconds > 0
                            ? 'bg-red-600 text-white cursor-not-allowed hover:bg-red-600'
                            : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    }`}
                    tabIndex={5}
                    disabled={processing || lockoutSeconds > 0}
                >
                    {processing ? (
                        <>
                            <Spinner className="mr-1.5 h-4 w-4" />
                            <span>Creating...</span>
                        </>
                    ) : lockoutSeconds > 0 ? (
                        <>
                            <Lock className="mr-1.5 h-4 w-4 animate-pulse" />
                            <span>
                                Locked (
                                {Math.floor(lockoutSeconds / 60)}:
                                {(lockoutSeconds % 60).toString().padStart(2, '0')}
                                )
                            </span>
                        </>
                    ) : (
                        <>
                            <span>Create Account</span>
                            <UserPlus className="ml-1.5 h-4 w-4" />
                        </>
                    )}
                </Button>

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
