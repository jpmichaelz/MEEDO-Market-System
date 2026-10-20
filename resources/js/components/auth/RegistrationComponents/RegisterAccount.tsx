import {
    ArrowLeftFromLine,
    Check,
    EyeIcon,
    EyeOffIcon,
    Lock,
    UserCircle,
    UserPlus,
} from 'lucide-react';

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
    const hasError = (field: string) => {
        return !!(formErrors[field] || errors[field]);
    };

    const password = formData.password || '';
    const confirmation = formData.password_confirmation || '';

    const requirements = [
        {
            label: 'At least 8 characters',
            met: password.length >= 8,
        },
        {
            label: 'Uppercase & lowercase letters',
            met: /[a-z]/.test(password) && /[A-Z]/.test(password),
        },
        {
            label: 'At least 1 number',
            met: /\d/.test(password),
        },
        {
            label: 'Passwords match',
            met: password.length > 0 && password === confirmation,
        },
        {
            label: 'At least 1 symbol',
            met: /[^A-Za-z0-9\s]/.test(password),
        },
    ];

    return (
        <section className="space-y-2.5 sm:space-y-3">
            <div className="space-y-2.5 sm:space-y-3">
                {lockoutSeconds > 0 && (
                    <div
                        className="relative overflow-hidden rounded-xl border border-red-300 bg-red-50/95 p-2.5 text-red-900 shadow-sm animate-in fade-in zoom-in-95 duration-200 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                        role="alert"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
                                Registration Throttled
                            </h4>
                            <span className="rounded-full bg-red-200/80 px-2 py-0.5 text-[11px] font-bold text-red-800 tabular-nums dark:bg-red-900/80 dark:text-red-200">
                                ⏳ {Math.floor(lockoutSeconds / 60)}:
                                {(lockoutSeconds % 60)
                                    .toString()
                                    .padStart(2, '0')}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-red-700/90 leading-relaxed dark:text-red-300/90">
                            Too many registration attempts from this network.
                            Please wait{' '}
                            <span className="font-bold text-red-900 dark:text-red-100 tabular-nums">
                                {Math.floor(lockoutSeconds / 60)}m{' '}
                                {(lockoutSeconds % 60)
                                    .toString()
                                    .padStart(2, '0')}
                                s
                            </span>{' '}
                            before submitting again.
                        </p>
                    </div>
                )}

                {/* Security Section */}
                <section
                    className="space-y-2.5 sm:space-y-3"
                    aria-labelledby="security-section-heading"
                >
                    <h3 id="security-section-heading" className="sr-only">
                        Security Information
                    </h3>
                    <div className="relative">
                        <Label
                            htmlFor="username"
                            className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
                        >
                            Username
                        </Label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center px-2.5 border-r border-blue-200 dark:border-blue-800/60 pointer-events-none">
                                <UserCircle className="h-4 w-4 text-blue-500" />
                            </span>
                            <Input
                                id="username"
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={(e) =>
                                    handleInputChange(
                                        'username',
                                        e.target.value,
                                    )
                                }
                                required
                                autoComplete="username"
                                aria-invalid={hasError('username')}
                                aria-describedby={hasError('username') ? 'username-error' : undefined}
                                placeholder="Choose a username"
                                className={`h-9 sm:h-9 text-base sm:text-sm pl-10 border-slate-400 hover:border-blue-500 dark:border-slate-500 dark:hover:border-blue-500 focus:border-blue-500 w-full min-h-[38px] transition-colors ${
                                    hasError('username')
                                        ? 'border-red-500 focus:border-red-500 hover:border-red-500'
                                        : ''
                                }`}
                            />
                        </div>
                        <InputError
                            id="username-error"
                            message={errors.username || formErrors.username}
                            className="mt-1"
                        />
                    </div>

                    <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2">
                        <div className="relative">
                            <Label
                                htmlFor="password"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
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
                                        handleInputChange(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="new-password"
                                    aria-invalid={hasError('password')}
                                    aria-describedby={hasError('password') ? 'password-error' : undefined}
                                    placeholder="Create strong password"
                                    className={`h-9 sm:h-9 text-base sm:text-sm pr-9 pl-10 border-slate-400 hover:border-blue-500 dark:border-slate-500 dark:hover:border-blue-500 focus:border-blue-500 w-full min-h-[38px] transition-colors ${
                                        hasError('password')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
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
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer z-10 p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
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
                            <InputError
                                id="password-error"
                                message={errors.password || formErrors.password}
                                className="mt-1"
                            />
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 block"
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
                                        handleInputChange(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    autoComplete="new-password"
                                    aria-invalid={hasError('password_confirmation')}
                                    aria-describedby={hasError('password_confirmation') ? 'password_confirmation-error' : undefined}
                                    placeholder="Confirm password"
                                    className={`h-9 sm:h-9 text-base sm:text-sm pr-9 pl-10 border-slate-400 hover:border-blue-500 dark:border-slate-500 dark:hover:border-blue-500 focus:border-blue-500 w-full min-h-[38px] transition-colors ${
                                        hasError('password_confirmation')
                                            ? 'border-red-500 focus:border-red-500 hover:border-red-500'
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
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer z-10 p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1"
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
                            <InputError
                                id="password_confirmation-error"
                                message={
                                    errors.password_confirmation ||
                                    formErrors.password_confirmation
                                }
                                className="mt-1"
                            />
                        </div>
                    </div>

                    {/* Dynamic Password Requirements List */}
                    <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-2.5 sm:p-3 dark:border-slate-800 dark:bg-slate-900/40">
                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                            Password Requirements:
                        </p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-1.5 text-[11px] sm:text-xs">
                            {requirements.map((req, idx) => (
                                <li
                                    key={idx}
                                    className={`flex items-center gap-1.5 transition-colors duration-150 ${
                                        req.met
                                            ? 'text-emerald-600 font-medium dark:text-emerald-400'
                                            : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                >
                                    <span
                                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
                                            req.met
                                                ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                                                : 'bg-slate-200/80 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                                        }`}
                                    >
                                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                                    </span>
                                    <span>{req.label}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            </div>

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
                    type="submit"
                    className={`w-full rounded-lg h-9.5 sm:h-9.5 min-h-[38px] text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md active:scale-[0.99] transition-all duration-150 ${
                        lockoutSeconds > 0
                            ? 'bg-red-600 text-white cursor-not-allowed hover:bg-red-600'
                            : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    }`}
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
                                Locked ({Math.floor(lockoutSeconds / 60)}:
                                {(lockoutSeconds % 60)
                                    .toString()
                                    .padStart(2, '0')}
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
