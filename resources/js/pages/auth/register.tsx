import { Form, Head, Link } from '@inertiajs/react';
import {
    ArrowLeftFromLine,
    EyeIcon,
    EyeOffIcon,
    Lock,
    Mail,
    MapPin,
    User,
} from 'lucide-react';
import { useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { home, login } from '@/routes';
import { store } from '@/routes/register';
import SystemLogo from '../Landing-Page/SystemLogo';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    return (
        <>
            <Head title="Register" />
            <div className="fixed inset-0 flex items-center justify-center overflow-hidden px-2 py-4 sm:px-4 sm:py-6">
                {/* Background: Visible Pattern + Smooth Gradient */}
                <div className="absolute inset-0 bg-[#0f172a] overflow-hidden">
                    {/* 1. Gradient: Navy (Bottom) to Royal Blue (Top) */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#2563eb]" />

                    {/* 2. Increased Opacity: Makes the pattern stand out clearly */}
                    <div
                        className="absolute inset-0 opacity-[0.4]"
                        style={{
                            backgroundImage: `url('/images/cubes.png')`,
                            backgroundRepeat: 'repeat',
                        }}
                    />

                    {/* 3. Soft Glow for a modern, premium feel */}
                    <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-blue-500/20 blur-[150px]" />
                </div>

                <div className="relative w-full max-w-lg scale-100 transform origin-center px-1">
                    {/* Single column layout */}
                    <div className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-3 sm:p-4 ring-1 ring-blue-50 max-h-[90vh] overflow-y-auto">
                        {/* Back button in top left of container */}
                        <Link
                            href={home()}
                            className="absolute top-3 left-3 z-10 sm:top-4 sm:left-4"
                        >
                            <Button className="bg-blue-600 text-white hover:bg-blue-700 px-2 py-1 sm:px-3 text-[10px] sm:text-xs">
                                <ArrowLeftFromLine className="mr-1 h-3 w-3" />
                                <span className="hidden sm:inline">Back</span>
                            </Button>
                        </Link>

                        {/* Logo and branding */}
                        <div className="flex flex-col items-center gap-1 sm:gap-2">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-1 text-center font-semibold text-slate-900"
                            >
                                <div className="scale-90 sm:scale-100 transform">
                                    <SystemLogo />
                                </div>
                            </Link>

                            <div className="space-y-0.5 sm:space-y-1 text-center">
                                <h1 className="text-base sm:text-lg font-bold text-blue-900 leading-tight">
                                    Create Account
                                </h1>
                                <p className="mx-auto max-w-[240px] sm:max-w-xs text-[10px] sm:text-xs text-slate-600">
                                    Join the MEEDO Market System and start
                                    managing your market operations.
                                </p>
                            </div>
                        </div>

                        {/* Register form with two-column inputs */}
                        <div className="space-y-1.5 sm:space-y-2">
                            <Form
                                {...store.form()}
                                resetOnSuccess={[
                                    'password',
                                    'password_confirmation',
                                ]}
                                disableWhileProcessing
                                className="flex flex-col gap-1.5 sm:gap-2"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-1.5 sm:gap-2 grid-cols-1 md:grid-cols-2">
                                            {/* Username */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="username"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    Username
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="username"
                                                        type="text"
                                                        name="username"
                                                        required
                                                        autoFocus
                                                        tabIndex={1}
                                                        autoComplete="username"
                                                        placeholder="Choose a username"
                                                        className="pl-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.username}
                                                />
                                            </div>

                                            {/* First Name */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="first_name"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    First Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="name"
                                                        type="text"
                                                        name="first_name"
                                                        required
                                                        tabIndex={1}
                                                        autoComplete="first_name"
                                                        placeholder="Name"
                                                        className="pl-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.first_name}
                                                />
                                            </div>

                                            {/* Last Name */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="last_name"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    Last Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="last_name"
                                                        type="text"
                                                        name="last_name"
                                                        required
                                                        tabIndex={1}
                                                        autoComplete="last_name"
                                                        placeholder="Last Name"
                                                        className="pl-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.last_name}
                                                />
                                            </div>

                                            {/* Email */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="email"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    Email
                                                </Label>
                                                <div className="relative">
                                                    <Mail className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        name="email"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="email"
                                                        placeholder="email@example.com"
                                                        className="pl-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>

                                            {/* Address */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="address"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    Address
                                                </Label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="address"
                                                        type="text"
                                                        name="address"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="address"
                                                        placeholder="Address"
                                                        className="pl-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.address}
                                                />
                                            </div>

                                            {/* Password */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="password"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    Password
                                                </Label>
                                                <div className="relative">
                                                    <Lock className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="password"
                                                        type={
                                                            showPassword
                                                                ? 'text'
                                                                : 'password'
                                                        }
                                                        name="password"
                                                        required
                                                        tabIndex={3}
                                                        autoComplete="new-password"
                                                        placeholder="Password"
                                                        className="pl-8 pr-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowPassword(
                                                                !showPassword,
                                                            )
                                                        }
                                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                                        tabIndex={-1}
                                                    >
                                                        {showPassword ? (
                                                            <EyeOffIcon className="h-3 w-3" />
                                                        ) : (
                                                            <EyeIcon className="h-3 w-3" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError
                                                    message={errors.password}
                                                />
                                            </div>

                                            {/* Confirm Password */}
                                            <div className="grid gap-0.5">
                                                <Label
                                                    htmlFor="password_confirmation"
                                                    className="text-gray-700 text-[10px] sm:text-xs font-medium"
                                                >
                                                    Confirm
                                                </Label>
                                                <div className="relative">
                                                    <Lock className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="password_confirmation"
                                                        type={
                                                            showConfirmPassword
                                                                ? 'text'
                                                                : 'password'
                                                        }
                                                        name="password_confirmation"
                                                        required
                                                        tabIndex={4}
                                                        autoComplete="new-password"
                                                        placeholder="Confirm"
                                                        className="pl-8 pr-8 h-8 text-[11px] sm:text-xs"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowConfirmPassword(
                                                                !showConfirmPassword,
                                                            )
                                                        }
                                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                                        tabIndex={-1}
                                                    >
                                                        {showConfirmPassword ? (
                                                            <EyeOffIcon className="h-3 w-3" />
                                                        ) : (
                                                            <EyeIcon className="h-3 w-3" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError
                                                    message={
                                                        errors.password_confirmation
                                                    }
                                                />
                                            </div>

                                            {/* Submit Button */}
                                            <div className="col-span-1 md:col-span-2 pt-1">
                                                <Button
                                                    type="submit"
                                                    className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700 h-8 text-xs font-semibold"
                                                    tabIndex={5}
                                                    disabled={processing}
                                                >
                                                    {processing && <Spinner />}
                                                    Create account
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Footer Link */}
                                        <div className="text-center text-[10px] text-slate-500 pt-0.5">
                                            Already have an account?{' '}
                                            <TextLink
                                                href={login()}
                                                className="text-black font-semibold"
                                                tabIndex={6}
                                            >
                                                Log in
                                            </TextLink>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
