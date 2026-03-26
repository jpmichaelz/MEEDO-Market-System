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
                {/* Background: Smooth Dark-to-Light Blue Gradient with Visible Cube Pattern */}
                <div className="fixed inset-0 bg-[#0f172a] overflow-hidden">
                    {/* 1. Base Dark-to-Light Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] via-[#1e40af] to-[#3b82f6]" />

                    {/* 2. Visible Cube Pattern */}
                    <div
                        className="absolute inset-0 opacity-[0.4]"
                        style={{
                            backgroundImage: `url('/images/cubes.png')`,
                            backgroundRepeat: 'repeat',
                        }}
                    />

                    {/* 3. Soft Ambient Glow */}
                    <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-blue-500/20 blur-[150px]" />
                </div>

                <div className="relative w-full max-w-2xl scale-[0.75] sm:scale-[0.8] transform origin-center">
                    {/* Single column layout */}
                    <div className="flex flex-col gap-3 sm:gap-4 rounded-2xl border border-blue-100 bg-white p-4 sm:p-6 ring-1 ring-blue-50">
                        {/* Back button in top left of container */}
                        <Link
                            href={home()}
                            className="absolute top-4 left-4 z-10 sm:top-6 sm:left-6"
                        >
                            <Button className="bg-blue-600 text-white hover:bg-blue-700 px-3 py-2 sm:px-4">
                                <ArrowLeftFromLine className="mr-1 h-3 w-3 sm:mr-2" />
                                <span className="hidden sm:inline">Back</span>
                            </Button>
                        </Link>
                        {/* Logo and branding */}
                        <div className="flex flex-col items-center gap-3 sm:gap-4">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-2 text-center font-semibold text-slate-900"
                            >
                                <div className="scale-125 sm:scale-150 transform">
                                    <SystemLogo />
                                </div>
                            </Link>

                            <div className="space-y-1 sm:space-y-2 text-center">
                                <h1 className="text-xl sm:text-2xl font-bold text-blue-900">
                                    Create Account
                                </h1>
                                <p className="mx-auto max-w-[280px] sm:max-w-xs text-xs sm:text-sm text-slate-600">
                                    Join the MEEDO Market System and start
                                    managing your market operations.
                                </p>
                            </div>
                        </div>

                        {/* Register form with two-column inputs */}
                        <div className="space-y-3 sm:space-y-4">
                            <Form
                                {...store.form()}
                                resetOnSuccess={[
                                    'password',
                                    'password_confirmation',
                                ]}
                                disableWhileProcessing
                                className="flex flex-col gap-4 sm:gap-6"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
                                            {/* Username */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="username"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    Username
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="username"
                                                        type="text"
                                                        name="username"
                                                        required
                                                        autoFocus
                                                        tabIndex={1}
                                                        autoComplete="username"
                                                        placeholder="Choose a username"
                                                        className="pl-10 h-10 text-sm"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.username}
                                                    className="mt-2"
                                                />
                                            </div>

                                            {/* First Name */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="first_name"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    First Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="name"
                                                        type="text"
                                                        name="first_name"
                                                        required
                                                        tabIndex={1}
                                                        autoComplete="first_name"
                                                        placeholder="First Name"
                                                        className="pl-10 h-10 text-sm"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.first_name}
                                                    className="mt-2"
                                                />
                                            </div>

                                            {/* Last Name */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="last_name"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    Last Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="last_name"
                                                        type="text"
                                                        name="last_name"
                                                        required
                                                        tabIndex={1}
                                                        autoComplete="last_name"
                                                        placeholder="Last Name"
                                                        className="pl-10 h-10 text-sm"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.last_name}
                                                    className="mt-2"
                                                />
                                            </div>

                                            {/* Email */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="email"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    Email
                                                </Label>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        name="email"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="email"
                                                        placeholder="email@example.com"
                                                        className="pl-10 h-10 text-sm"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>

                                            {/* Address */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="address"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    Address
                                                </Label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="address"
                                                        type="text"
                                                        name="address"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="address"
                                                        placeholder="address"
                                                        className="pl-10 h-10 text-sm"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.address}
                                                />
                                            </div>

                                            {/* Password */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="password"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    Password
                                                </Label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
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
                                                        className="pl-10 pr-10 h-10 text-sm"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowPassword(
                                                                !showPassword,
                                                            )
                                                        }
                                                        className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                                        tabIndex={-1}
                                                    >
                                                        {showPassword ? (
                                                            <EyeOffIcon className="h-4 w-4" />
                                                        ) : (
                                                            <EyeIcon className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError
                                                    message={errors.password}
                                                />
                                            </div>

                                            {/* Confirm Password */}
                                            <div className="grid gap-2">
                                                <Label
                                                    htmlFor="password_confirmation"
                                                    className="text-gray-700 text-sm"
                                                >
                                                    Confirm password
                                                </Label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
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
                                                        placeholder="Confirm password"
                                                        className="pl-10 pr-10 h-10 text-sm"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowConfirmPassword(
                                                                !showConfirmPassword,
                                                            )
                                                        }
                                                        className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                                        tabIndex={-1}
                                                    >
                                                        {showConfirmPassword ? (
                                                            <EyeOffIcon className="h-4 w-4" />
                                                        ) : (
                                                            <EyeIcon className="h-4 w-4" />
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
                                            <div className="col-span-1 md:col-span-2">
                                                <Button
                                                    type="submit"
                                                    className="mt-2 w-full rounded-2 bg-blue-600 text-white hover:bg-blue-700 h-11 text-sm"
                                                    tabIndex={5}
                                                    disabled={processing}
                                                >
                                                    {processing && <Spinner />}
                                                    Create account
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Footer Link */}
                                        <div className="text-center text-xs sm:text-sm text-slate-500 pt-2">
                                            Already have an account?{' '}
                                            <TextLink
                                                href={login()}
                                                className="text-black font-medium"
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
