import { Transition } from '@headlessui/react';
import { Head, useForm } from '@inertiajs/react';
import { Check, Eye, EyeOff, Lock } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import PasswordController from '@/actions/App/Http/Controllers/Settings/PasswordController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { cn } from '@/lib/utils';
import { edit } from '@/routes/user-password';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Password settings',
        href: edit().url,
    },
];

function Password() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const confirmationInput = useRef<HTMLInputElement>(null);

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const {
        data,
        setData,
        put,
        processing,
        errors,
        reset,
        recentlySuccessful,
        clearErrors,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const isMismatch = Boolean(
        data.password_confirmation &&
            data.password &&
            data.password !== data.password_confirmation,
    );

    const handleFieldChange = (field: keyof typeof data, value: string) => {
        setData(field, value);
        if (errors[field]) {
            clearErrors(field);
        }
        if (field === 'password' && errors.password_confirmation) {
            clearErrors('password_confirmation');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (data.password !== data.password_confirmation) {
            toast.error('Passwords do not match', {
                description: 'New password and confirmation must be identical.',
            });
            confirmationInput.current?.focus();
            return;
        }

        put(PasswordController.update.url(), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                clearErrors();
                setShowCurrentPassword(false);
                setShowPassword(false);
                setShowPasswordConfirmation(false);
                toast.success('Password updated successfully', {
                    description: 'Your account password has been updated.',
                });
            },
            onError: (errs) => {
                const firstErr = Object.values(errs)[0];
                toast.error('Failed to update password', {
                    description:
                        firstErr ||
                        'Please check the highlighted errors and try again.',
                });

                if (errs.current_password) {
                    currentPasswordInput.current?.focus();
                } else if (errs.password) {
                    passwordInput.current?.focus();
                } else if (errs.password_confirmation) {
                    confirmationInput.current?.focus();
                }
            },
        });
    };

    return (
        <>
            <Head title="Password settings" />

            <h1 className="sr-only">Password Settings</h1>

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-4 sm:p-6 transition-colors duration-300">
                        <SettingsLayout>
                            <div className="space-y-6">
                                <Heading
                                    variant="small"
                                    title="Update password"
                                    description="Ensure your account is using a long, random password to stay secure"
                                />

                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-4"
                                >
                                    <div className="grid gap-2">
                                        <Label htmlFor="current_password">
                                            Current password{' '}
                                            <span className="text-red-500">*</span>
                                        </Label>

                                        <div className="relative">
                                            <Input
                                                id="current_password"
                                                ref={currentPasswordInput}
                                                name="current_password"
                                                type={
                                                    showCurrentPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                value={data.current_password}
                                                onChange={(e) =>
                                                    handleFieldChange(
                                                        'current_password',
                                                        e.target.value,
                                                    )
                                                }
                                                className={cn(
                                                    'mt-1 block w-full pr-10',
                                                    errors.current_password &&
                                                        'border-rose-500 focus-visible:ring-rose-500/20 bg-rose-50/30 dark:bg-rose-950/20',
                                                )}
                                                autoComplete="current-password"
                                                placeholder="Current password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowCurrentPassword(
                                                        !showCurrentPassword,
                                                    )
                                                }
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                                tabIndex={-1}
                                                aria-label={
                                                    showCurrentPassword
                                                        ? 'Hide password'
                                                        : 'Show password'
                                                }
                                            >
                                                {showCurrentPassword ? (
                                                    <EyeOff size={16} />
                                                ) : (
                                                    <Eye size={16} />
                                                )}
                                            </button>
                                        </div>

                                        <InputError
                                            message={errors.current_password}
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password">
                                            New password{' '}
                                            <span className="text-red-500">*</span>
                                        </Label>

                                        <div className="relative">
                                            <Input
                                                id="password"
                                                ref={passwordInput}
                                                name="password"
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                value={data.password}
                                                onChange={(e) =>
                                                    handleFieldChange(
                                                        'password',
                                                        e.target.value,
                                                    )
                                                }
                                                className={cn(
                                                    'mt-1 block w-full pr-10',
                                                    errors.password &&
                                                        'border-rose-500 focus-visible:ring-rose-500/20 bg-rose-50/30 dark:bg-rose-950/20',
                                                )}
                                                autoComplete="new-password"
                                                placeholder="New password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(!showPassword)
                                                }
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                                tabIndex={-1}
                                                aria-label={
                                                    showPassword
                                                        ? 'Hide password'
                                                        : 'Show password'
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={16} />
                                                ) : (
                                                    <Eye size={16} />
                                                )}
                                            </button>
                                        </div>

                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password_confirmation">
                                            Confirm password{' '}
                                            <span className="text-red-500">*</span>
                                        </Label>

                                        <div className="relative">
                                            <Input
                                                id="password_confirmation"
                                                ref={confirmationInput}
                                                name="password_confirmation"
                                                type={
                                                    showPasswordConfirmation
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                value={data.password_confirmation}
                                                onChange={(e) =>
                                                    handleFieldChange(
                                                        'password_confirmation',
                                                        e.target.value,
                                                    )
                                                }
                                                className={cn(
                                                    'mt-1 block w-full pr-10',
                                                    (errors.password_confirmation ||
                                                        isMismatch) &&
                                                        'border-rose-500 focus-visible:ring-rose-500/20 bg-rose-50/30 dark:bg-rose-950/20',
                                                )}
                                                autoComplete="new-password"
                                                placeholder="Confirm password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPasswordConfirmation(
                                                        !showPasswordConfirmation,
                                                    )
                                                }
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                                tabIndex={-1}
                                                aria-label={
                                                    showPasswordConfirmation
                                                        ? 'Hide password'
                                                        : 'Show password'
                                                }
                                            >
                                                {showPasswordConfirmation ? (
                                                    <EyeOff size={16} />
                                                ) : (
                                                    <Eye size={16} />
                                                )}
                                            </button>
                                        </div>

                                        <InputError
                                            message={
                                                errors.password_confirmation ||
                                                (isMismatch
                                                    ? 'Passwords do not match.'
                                                    : undefined)
                                            }
                                        />
                                    </div>

                                    <div className="flex items-center gap-4 pt-2">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            data-test="update-password-button"
                                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-all h-9 px-4 text-xs flex items-center gap-2"
                                        >
                                            <Lock size={14} />
                                            <span>
                                                {processing
                                                    ? 'Updating...'
                                                    : 'Update Password'}
                                            </span>
                                        </Button>

                                        <Transition
                                            show={recentlySuccessful}
                                            enter="transition ease-in-out"
                                            enterFrom="opacity-0"
                                            leave="transition ease-in-out"
                                            leaveTo="opacity-0"
                                        >
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                <Check size={14} />
                                                <span>Password updated successfully</span>
                                            </div>
                                        </Transition>
                                    </div>
                                </form>
                            </div>
                        </SettingsLayout>
                    </div>
                </div>
            </div>
        </>
    );
}

Password.layout = (page: React.ReactNode) => (
    <AppLayout breadcrumbs={breadcrumbs}>{page}</AppLayout>
);

export default Password;
