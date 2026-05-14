import {
    ArrowRightFromLine,
    EyeIcon,
    EyeOffIcon,
    Lock,
    Mail,
    User,
    UserCircle,
} from 'lucide-react';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterAccountProps {
    errors: Record<string, string>;
    formData: {
        first_name: string;
        last_name: string;
        email: string;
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
    nextStep: () => void;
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
    nextStep,
}: RegisterAccountProps) {
    const [visualErrors, setVisualErrors] = useState<Record<string, boolean>>(
        {},
    );
    const [hasSubmitted, setHasSubmitted] = useState(false);

    // Show toast notifications only on submission and set visual errors
    useEffect(() => {
        if (!hasSubmitted) return;

        const allErrors = { ...formErrors, ...errors };
        const errorEntries = Object.entries(allErrors).filter(
            ([, message]) => message,
        );

        if (errorEntries.length > 0) {
            // Group multiple errors into a single toast
            const errorMessages = errorEntries.map(([field, message]) => {
                const fieldName = field
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (l) => l.toUpperCase());
                return `${fieldName}: ${message}`;
            });

            toast.error(errorMessages.join('\n'), {
                duration: 5000,
            });

            // Set visual errors
            const newVisualErrors: Record<string, boolean> = {};
            errorEntries.forEach(([field]) => {
                newVisualErrors[field] = true;
            });

            // Defer state update to avoid cascading render warning
            const visualTimer = setTimeout(() => {
                setVisualErrors(newVisualErrors);
            }, 0);

            // Clear visual errors after 3 seconds
            const timer = setTimeout(() => {
                setVisualErrors({});
            }, 3000);

            return () => {
                clearTimeout(visualTimer);
                clearTimeout(timer);
            };
        }
    }, [formErrors, errors, hasSubmitted]);

    // Helper function to determine if an input has errors
    const hasError = (field: string) => {
        // Only show actual errors, not visual errors after they're cleared
        return !!(formErrors[field] || errors[field] || visualErrors[field]);
    };

    // Handle input changes and clear visual errors for that field
    const handleInputChangeWithClear = (field: string, value: string) => {
        handleInputChange(field, value);

        // Clear visual error for this field immediately when user starts typing
        if (visualErrors[field]) {
            setVisualErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    return (
        <section className="space-y-2">
            <div className="space-y-6 ">
                {/* Identity Section - Responsive grid */}
                <section
                    className="space-y-2"
                    aria-labelledby="identity-section-heading"
                >
                    <h3 id="identity-section-heading" className="sr-only">
                        Personal Information
                    </h3>
                    <div className="grid gap-2 grid-cols-1 md:grid-cols-2">
                        <div className="relative">
                            <Label
                                htmlFor="first_name"
                                className="text-xs font-medium text-slate-700 mb-1 block"
                            >
                                First Name
                            </Label>

                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <User className="h-4 w-4 text-blue-400" />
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
                                    className={`h-9 text-sm border-blue-200 focus:border-blue-400 pl-10 pr-10 w-full ${
                                        hasError('first_name')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="last_name"
                                className="text-xs font-medium text-slate-700 mb-1 block"
                            >
                                Last Name
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <User className="h-4 w-4 text-blue-400" />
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
                                    className={`h-9 text-sm border-blue-200 focus:border-blue-400 pl-10 pr-10 w-full ${
                                        hasError('last_name')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <Label
                            htmlFor="email"
                            className="text-xs font-medium text-slate-700 mb-1 block"
                        >
                            Email Address
                        </Label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                <Mail className="h-4 w-4 text-blue-400" />
                            </span>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={(e) =>
                                    handleInputChangeWithClear(
                                        'email',
                                        e.target.value,
                                    )
                                }
                                required
                                tabIndex={3}
                                autoComplete="email"
                                placeholder="email@example.com"
                                className={`h-9 text-sm border-blue-200 focus:border-blue-400 pl-10 ${
                                    hasError('email')
                                        ? 'border-red-500 focus:border-red-500'
                                        : ''
                                }`}
                            />
                        </div>
                    </div>
                </section>

                {/* Security Section */}
                <section
                    className="space-y-3"
                    aria-labelledby="security-section-heading"
                >
                    <h3 id="security-section-heading" className="sr-only">
                        Security Information
                    </h3>
                    <div className="relative">
                        <Label
                            htmlFor="username"
                            className="text-xs font-medium text-slate-700 mb-1 block"
                        >
                            Username
                        </Label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                <UserCircle className="h-4 w-4 text-blue-400" />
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
                                tabIndex={4}
                                autoComplete="username"
                                placeholder="Choose a unique username"
                                className={`h-9 text-sm border-blue-200 focus:border-blue-400 pl-10 ${
                                    hasError('username')
                                        ? 'border-red-500 focus:border-red-500'
                                        : ''
                                }`}
                            />
                        </div>
                    </div>

                    <div className="grid gap-2 grid-cols-1 md:grid-cols-2">
                        <div className="relative">
                            <Label
                                htmlFor="password"
                                className="text-xs font-medium text-slate-700 mb-1 block"
                            >
                                Password
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <Lock className="h-4 w-4 text-blue-400" />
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
                                    tabIndex={5}
                                    autoComplete="new-password"
                                    placeholder="Create strong password"
                                    className={`h-9 text-sm pr-8 pl-10 border-blue-200 focus:border-blue-400 w-full ${
                                        hasError('password')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    tabIndex={-1}
                                >
                                    {showPassword ? (
                                        <EyeOffIcon className="h-3 w-3" />
                                    ) : (
                                        <EyeIcon className="h-3 w-3" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="relative">
                            <Label
                                htmlFor="password_confirmation"
                                className="text-xs font-medium text-slate-700 mb-1 block"
                            >
                                Confirm Password
                            </Label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 flex items-center px-2 border-r border-blue-300 pointer-events-none">
                                    <Lock className="h-4 w-4 text-blue-400" />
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
                                    tabIndex={6}
                                    autoComplete="new-password"
                                    placeholder="Confirm password"
                                    className={`h-9 text-sm pr-8 pl-10 border-blue-200 focus:border-blue-400 w-full ${
                                        hasError('password_confirmation')
                                            ? 'border-red-500 focus:border-red-500'
                                            : ''
                                    }`}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword,
                                        )
                                    }
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer z-10"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOffIcon className="h-3 w-3" />
                                    ) : (
                                        <EyeIcon className="h-3 w-3" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Full width Next button */}
            <footer className="pt-2">
                <Button
                    type="button"
                    onClick={() => {
                        setHasSubmitted(true);
                        nextStep();
                    }}
                    className="w-full rounded-md bg-blue-600 text-white hover:bg-blue-700 h-8 text-sm cursor-pointer"
                    tabIndex={7}
                >
                    Next
                    <ArrowRightFromLine className="ml-1 h-4 w-4" />
                </Button>
            </footer>
        </section>
    );
}
