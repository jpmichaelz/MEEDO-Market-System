import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeftFromLine, Eye, EyeOff, Lock, User } from 'lucide-react';
import { useState } from 'react';

import LoginProcessing from '@/components/auth/LoginComponents/LoginProcessing';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { home, register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import SystemLogoWhite from '../Landing-Page/SystemLogoWhite';

type Props = {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
};

export default function Login({
    status,
    canResetPassword,
    canRegister,
}: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [dismissedError, setDismissedError] = useState<string | null>(null);

    return (
        <>
            <Head title="Log in">
                <link
                    rel="preload"
                    href="/icons/MeedoLogoWithNameWhite.png"
                    as="image"
                    fetchPriority="high"
                />
            </Head>
            <div className="relative flex min-h-svh items-center justify-center overflow-hidden px-2 py-4 sm:px-4 sm:py-6">
                <Form {...store.form()} resetOnSuccess={['password']}>
                    {({ processing, errors }) => {
                        const errorMessage = errors.username || errors.password;
                        const showError =
                            errorMessage && dismissedError !== errorMessage;

                        return (
                            <>
                                {/* Full-screen overlay showing Loading, Error, or Success state */}
                                <LoginProcessing
                                    processing={processing}
                                    error={showError ? errorMessage : null}
                                    onDismissError={() =>
                                        setDismissedError(errorMessage || null)
                                    }
                                />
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

                                <div className="relative w-full max-w-4xl scale-[0.85] sm:scale-[0.9] animate-in fade-in zoom-in-95 duration-200">
                                    {/* Two-column layout */}
                                    <div className="shadow-2xl shadow-blue-900/50 flex flex-col gap-4 sm:gap-6 rounded-2xl border border-gray-400 bg-white p-4 sm:p-6 lg:flex-row relative">
                                        {/* Back button in top left of container */}
                                        <Link
                                            href={home()}
                                            className="absolute top-4 left-4 z-10 sm:top-6 sm:left-6 animate-in fade-in duration-150"
                                        >
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="rounded-lg border border-slate-300 hover:bg-slate-100 h-10 text-sm font-medium cursor-pointer transition-colors px-3 sm:px-4"
                                            >
                                                <ArrowLeftFromLine className="mr-1.5 h-4 w-4" />
                                                <span className="hidden sm:inline">
                                                    Back
                                                </span>
                                            </Button>
                                        </Link>
                                        {/* Left column - Logo and branding */}
                                        <div className="relative flex flex-1 flex-col items-center justify-center gap-3 sm:gap-4 rounded-l-2xl p-4 sm:p-6 lg:p-8 text-white bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] overflow-hidden lg:rounded-l-2xl rounded-2xl animate-in fade-in duration-200">
                                            <Link
                                                href={home()}
                                                className="relative z-10 flex flex-col items-center gap-2 text-center font-semibold"
                                            >
                                                <div className="scale-150 sm:scale-175 lg:scale-200 text-center transform mb-4 animate-in fade-in zoom-in-95 duration-150">
                                                    <SystemLogoWhite />
                                                </div>
                                                <h2 className="mx-auto mt-6 max-w-[280px] sm:max-w-xs text-sm sm:text-base text-white/90 animate-in fade-in duration-150">
                                                    Sign in to your account to
                                                    access the MEEDO Market
                                                    System.
                                                </h2>
                                            </Link>
                                        </div>

                                        {/* Right column - Login form */}
                                        <div className="flex flex-1 flex-col justify-center pl-0 lg:pl-6 pt-4 lg:pt-0 animate-in fade-in duration-200">
                                            <div className="space-y-3 sm:space-y-4">
                                                <div className="space-y-1 animate-in fade-in duration-150">
                                                    <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
                                                        Log in to your account
                                                    </h2>
                                                    <p className="text-xs text-slate-500">
                                                        Use your username and
                                                        password to access the
                                                        system.
                                                    </p>
                                                </div>

                                                <div className="flex flex-col gap-6">
                                                    <div className="grid gap-4 sm:gap-6">
                                                        <div className="grid gap-2 text-gray-700 animate-in fade-in duration-150">
                                                            <Label
                                                                htmlFor="username"
                                                                className="text-sm"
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
                                                                    placeholder="Enter your username"
                                                                    className="pl-10 h-10 text-sm"
                                                                />
                                                            </div>
                                                            <InputError
                                                                message={
                                                                    errors.username
                                                                }
                                                            />
                                                        </div>

                                                        <div className="grid gap-2 animate-in fade-in duration-150">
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
                                                                    tabIndex={2}
                                                                    autoComplete="current-password"
                                                                    placeholder="Password"
                                                                    className="pl-10 pr-10 text-black h-10 text-sm"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setShowPassword(
                                                                            !showPassword,
                                                                        )
                                                                    }
                                                                    className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                                                >
                                                                    {showPassword ? (
                                                                        <EyeOff className="h-4 w-4 cursor-pointer" />
                                                                    ) : (
                                                                        <Eye className="h-4 w-4 cursor-pointer" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                            <InputError
                                                                message={
                                                                    errors.password
                                                                }
                                                            />
                                                        </div>

                                                        <div className="flex items-center justify-between text-gray-700 flex-row sm:flex-row gap-3 sm:gap-4 animate-in fade-in duration-150">
                                                            <div className="flex items-center space-x-3 text-gray-800">
                                                                <Checkbox
                                                                    id="remember"
                                                                    name="remember"
                                                                    tabIndex={3}
                                                                    className="border-black data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-200 cursor-pointer"
                                                                />
                                                                <Label
                                                                    htmlFor="remember"
                                                                    className="text-sm"
                                                                >
                                                                    Remember me
                                                                </Label>
                                                            </div>
                                                            {canResetPassword && (
                                                                <TextLink
                                                                    href={request()}
                                                                    className="text-sm text-black font-medium"
                                                                    tabIndex={5}
                                                                >
                                                                    Forgot
                                                                    password?
                                                                </TextLink>
                                                            )}
                                                        </div>

                                                        <Button
                                                            type="submit"
                                                            className="mt-2 sm:mt-4 w-full rounded-full bg-blue-600 text-white hover:bg-blue-700 cursor-pointer h-11 text-sm animate-in fade-in duration-150"
                                                            tabIndex={4}
                                                            disabled={
                                                                processing
                                                            }
                                                        >
                                                            {processing && (
                                                                <Spinner />
                                                            )}
                                                            Log in
                                                        </Button>
                                                    </div>

                                                    {canRegister && (
                                                        <div className="text-center text-xs sm:text-sm text-slate-500 pt-2 animate-in fade-in duration-150">
                                                            Don't have an
                                                            account?{' '}
                                                            <TextLink
                                                                href={register()}
                                                                className="text-black font-medium hover:text-blue-600"
                                                                tabIndex={5}
                                                            >
                                                                Sign up
                                                            </TextLink>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        );
                    }}
                </Form>

                {status && (
                    <div className="absolute bottom-4 left-0 right-0 text-center text-sm font-medium text-slate-700">
                        {status}
                    </div>
                )}
            </div>
        </>
    );
}
