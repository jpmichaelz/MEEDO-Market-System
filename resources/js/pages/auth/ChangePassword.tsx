import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import React, { useState } from 'react';
import { route } from 'ziggy-js';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';

export default function ChangePassword() {
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('password.change.update'));
    };

    return (
        <AuthLayout
            title="Action Required: Change Your Password"
            description="Your account was set up by a Market Supervisor. For security reasons, you must set a new personal password before accessing the system."
        >
            <Head title="Change Password Required" />

            <div className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-amber-800 dark:text-amber-300">
                <div className="flex items-start gap-3">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div className="text-xs leading-relaxed font-medium">
                        <p className="font-bold">Initial Login Security Policy</p>
                        <p className="mt-1">
                            Your default temporary password is{' '}
                            <code className="rounded bg-amber-200/50 px-1.5 py-0.5 font-mono font-bold text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
                                password12345
                            </code>
                            . Please enter it below and choose a secure new password.
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-2">
                    <Label htmlFor="current_password">Current Password</Label>
                    <div className="relative">
                        <Input
                            id="current_password"
                            type={showCurrentPassword ? 'text' : 'password'}
                            value={data.current_password}
                            onChange={(e) =>
                                setData('current_password', e.target.value)
                            }
                            placeholder="password12345"
                            className="pr-10"
                            autoFocus
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setShowCurrentPassword(!showCurrentPassword)
                            }
                            className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                            {showCurrentPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                    <InputError message={errors.current_password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password">New Password</Label>
                    <div className="relative">
                        <Input
                            id="password"
                            type={showNewPassword ? 'text' : 'password'}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Minimum 8 characters"
                            className="pr-10"
                        />
                        <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                            {showNewPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                    <InputError message={errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">
                        Confirm New Password
                    </Label>
                    <Input
                        id="password_confirmation"
                        type={showNewPassword ? 'text' : 'password'}
                        value={data.password_confirmation}
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        placeholder="Re-enter new password"
                    />
                    <InputError message={errors.password_confirmation} />
                </div>

                <Button
                    type="submit"
                    className="mt-2 h-11 w-full bg-linear-to-r from-blue-600 to-indigo-600 font-bold text-white shadow-lg shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700"
                    disabled={processing}
                >
                    {processing ? (
                        <Spinner />
                    ) : (
                        <span className="flex items-center gap-2">
                            <KeyRound className="h-4 w-4" />
                            Update Password & Continue
                        </span>
                    )}
                </Button>
            </form>
        </AuthLayout>
    );
}
