import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Eye, EyeOff, Lock, User } from 'lucide-react';
import { useEffect, useState } from 'react';

import AttemptLockoutAlert from '@/components/auth/LoginComponents/AttemptLockoutAlert';
import LoginProcessing from '@/components/auth/LoginComponents/LoginProcessing';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import axios from '@/lib/axios';
import SystemLogo from '@/pages/Landing-Page/SystemLogo';
import { home, register } from '@/routes';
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
    const [isValidating, setIsValidating] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
    const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
    const [errors, setErrors] = useState<{
        username?: string;
        password?: string;
    }>({});

    // Live countdown timer for account lockout
    useEffect(() => {
        if (lockoutSeconds <= 0) return;

        const timer = setInterval(() => {
            setLockoutSeconds((prev) => {
                if (prev <= 1) {
                    setAttemptsLeft(null);
                    setErrors({});
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [lockoutSeconds]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (lockoutSeconds > 0) return;

        setErrors({});
        setIsValidating(true);

        const formData = new FormData(e.currentTarget);
        const username = formData.get('username') as string;
        const password = formData.get('password') as string;
        const remember = formData.get('remember');

        try {
            const response = await axios.post('/login', {
                username,
                password,
                remember: remember ? 'on' : '',
            });

            // Step 1 Complete: Authentication Succeeded!
            setIsValidating(false);
            setAttemptsLeft(null);
            setLockoutSeconds(0);

            // Step 2 Start: Trigger 2-second LoginProcessing animation overlay
            setIsSuccess(true);

            // Determine role-based target redirect route
            const redirectUrl =
                response.request?.responseURL ||
                response.data?.url ||
                '/dashboard';

            // Step 3: Wait EXACTLY 1.5 seconds before redirecting to dashboard
            setTimeout(() => {
                router.visit(redirectUrl);
            }, 1500);
        } catch (err: any) {
            // Authentication Failed: Stop validation loader and display errors
            setIsValidating(false);
            setIsSuccess(false);

            const data = err.response?.data;
            const resStatus = err.response?.status;

            if (resStatus === 429 || data?.is_locked) {
                const sec = data?.seconds_remaining || 60;
                setLockoutSeconds(sec);
                setAttemptsLeft(0);
                setErrors({
                    username:
                        data?.message ||
                        data?.errors?.username?.[0] ||
                        'Too many login attempts. Please wait before trying again.',
                });
            } else if (resStatus === 422) {
                const rawErrors = data?.errors || {};
                const left =
                    data?.attempts_left !== undefined
                        ? data.attempts_left
                        : null;
                setAttemptsLeft(left);

                if (data?.seconds_remaining > 0) {
                    setLockoutSeconds(data.seconds_remaining);
                }

                setErrors({
                    username: Array.isArray(rawErrors.username)
                        ? rawErrors.username[0]
                        : rawErrors.username ||
                          'These credentials do not match our records.',
                    password: Array.isArray(rawErrors.password)
                        ? rawErrors.password[0]
                        : rawErrors.password,
                });
            } else {
                setErrors({
                    username: 'An unexpected error occurred. Please try again.',
                });
            }
        }
    };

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
            <main className="relative flex min-h-svh items-center justify-center overflow-x-hidden px-6 py-10 sm:px-8 sm:py-12">
                {/* Accessible skip link for keyboard & screen reader navigation */}
                <a
                    href="#main-login-form"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-slate-900 focus:font-semibold focus:text-xs focus:rounded-md focus:shadow-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                >
                    Skip to login form
                </a>

                {/* Modern & Simple Back button */}
                <div className="absolute top-5 left-5 sm:top-6 sm:left-6 z-30 animate-in fade-in duration-200">
                    <Link
                        href={home()}
                        prefetch
                        className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-white shadow-sm backdrop-blur-md hover:bg-white/20 hover:border-white/30 active:scale-95 transition-all duration-200 cursor-pointer"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                        <span>Back to Home</span>
                    </Link>
                </div>

                {/* State 2: Full-Page LoginProcessing animation overlay (runs for 1.5 seconds on successful validation) */}
                <LoginProcessing success={isSuccess} />

                <form
                    id="main-login-form"
                    onSubmit={handleSubmit}
                    className="w-full flex justify-center"
                >
                    {/* Background: Visible Pattern + Smooth Gradient */}
                    <div className="absolute inset-0 bg-[#0f172a] overflow-hidden">
                        {/* 1. Gradient: Navy (Bottom) to Royal Blue (Top) */}
                        <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#2563eb]" />

                        {/* 2. Increased Opacity: Makes the pattern stand out clearly */}
                        <div
                            className="absolute inset-0 opacity-[0.35]"
                            style={{
                                backgroundImage: `url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEMAAABkCAMAAADqvX3PAAAAKlBMVEUAAADX19fX19fBwcHT09PX19fW1tbT09PW1tbV1dXOzs7Ozs7BwcHV1dX5uIg2AAAADnRSTlMAPQAKH0czAAApFAAAAHys1goAAAHwSURBVHja7ZfdcuMwCEb1GUIDcd//dZuk2n5rZzCKOzuzFzo3+XNOBAIHtQosxwi0XUw/jjh2qN1pVzV43FJwJIDLuq5tvaNmzxeEZI5wWP/p9v0gypgGYhGH8fL28yyM7ycOJkFlJW3tZDHhRdBjIO22JR6a1BGMgTAWopvr6BC1jSB1MDWyXYfvkpDlg4iiV83lITiuoXZL+U4/ltcNq2MhogaYBWMYjYU8HHfSRdTrCIOLYImemrfz8dMO6DlVGYyFMWz3tmuGY6GgO1ikXVM51JDXurBO0nyEcyPTnvOXvmyb0hzqfV64jUUYw47Re9CZe6EbeC+M39+TcfK/gTFZuxZgOSag7aMASwGkrQW1Y2lLwXRMx3RMx3T8Pw67FpSOcA5RCccOcTMNL05aRw7Fn2kizA7+1VNH6ENAOBgOxiIK888dHPVqh+Q/yeknzQfHkhx+nqyjT0QFzDUd2Skp53lp7PdFnEkYIhzQv/KRzJUV0QdDSON5+S14CEW0vqSTiAPWWDknCLsY0BZxnNP0L/Z9YQEO8yznXZ2yNwfgTu7rNFgj9aamvS9eZljMTNOeoybSGNwQkvZ+3XrCU07t4HmWSBjDLBzEwdSzhMYcRPRZNYmgdjA1FyahcKQIqpKZs8N0TMd0TMd0/BvHF8n9f8tHo7HcAAAAAElFTkSuQmCC')`,
                                backgroundRepeat: 'repeat',
                            }}
                        />

                        {/* 3. Soft Glow for a modern, premium feel */}
                        <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-blue-500/20 blur-[150px]" />
                    </div>

                    <div className="relative w-full max-w-[400px] sm:max-w-md lg:max-w-4xl lg:scale-[0.9] animate-in fade-in zoom-in-95 duration-200">
                        {/* Two-column layout container on desktop, clean single-card on mobile */}
                        <div className="shadow-2xl shadow-blue-900/50 flex flex-col gap-4 sm:gap-6 rounded-2xl border border-gray-400 bg-white p-6 sm:p-7 lg:p-6 lg:flex-row relative overflow-hidden">
                            {/* State 1: In-Container Loading Overlay (Soft Dim Scrim with Floating Badge) */}
                            {isValidating && (
                                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/40 backdrop-blur-[2px] animate-in fade-in duration-200 p-4 text-center">
                                    <div className="flex flex-col items-center gap-3 animate-in zoom-in-95 duration-200 bg-white/95 shadow-2xl rounded-2xl p-5 border border-slate-200/80 max-w-[280px] w-full">
                                        {/* Centered MEEDO Logo */}
                                        <div className="relative flex items-center justify-center">
                                            <div className="scale-110">
                                                <SystemLogo />
                                            </div>
                                        </div>

                                        {/* 3-dot bounce loader */}
                                        <div className="flex items-center gap-1.5 my-0.5">
                                            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]" />
                                            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]" />
                                            <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-bounce" />
                                        </div>

                                        <div className="space-y-0.5">
                                            <p className="text-sm font-bold text-slate-900">
                                                Signing in...
                                            </p>
                                            <p className="text-[11px] text-slate-500 font-medium">
                                                Validating credentials, please
                                                wait
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Left column - Logo and branding (Desktop only - untouched original UI) */}
                            <div className="hidden lg:flex relative flex-1 flex-col items-center justify-center gap-3 sm:gap-4 rounded-l-2xl p-4 sm:p-6 lg:p-8 text-white bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] overflow-hidden lg:rounded-l-2xl rounded-2xl animate-in fade-in duration-200">
                                <Link
                                    href={home()}
                                    className="relative z-10 flex flex-col items-center gap-2 text-center font-semibold"
                                >
                                    <div className="scale-150 sm:scale-175 lg:scale-200 text-center transform mb-4 animate-in fade-in zoom-in-95 duration-150">
                                        <SystemLogoWhite />
                                    </div>
                                    <h2 className="mx-auto mt-6 max-w-[280px] sm:max-w-xs text-sm sm:text-base text-white/90 animate-in fade-in duration-150">
                                        Sign in to your account to access the
                                        MEEDO Market System.
                                    </h2>
                                </Link>
                            </div>

                            {/* Right column - Login form */}
                            <div className="flex flex-1 flex-col justify-center pl-0 lg:pl-6 pt-0 lg:pt-0 animate-in fade-in duration-200">
                                <div className="space-y-3 sm:space-y-4">
                                    {/* Mobile-Only Logo */}
                                    <div className="flex flex-col items-center text-center mb-2 lg:hidden">
                                        <div className="mb-2">
                                            <SystemLogo />
                                        </div>
                                    </div>

                                    {/* Unified Responsive Form Header */}
                                    <div className="text-center lg:text-left space-y-1 animate-in fade-in duration-150">
                                        <h1 className="text-lg sm:text-xl font-semibold text-slate-900">
                                            Log in to your account
                                        </h1>
                                        <p className="text-xs text-slate-500">
                                            Use your username and password to
                                            access the system.
                                        </p>
                                    </div>

                                    {/* Real-time Rate Limit & Lockout Alert Banner */}
                                    <AttemptLockoutAlert
                                        attemptsLeft={attemptsLeft}
                                        lockoutSeconds={lockoutSeconds}
                                    />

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
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 pointer-events-none" />
                                                    <Input
                                                        id="username"
                                                        type="text"
                                                        name="username"
                                                        required
                                                        autoFocus
                                                        autoComplete="username"
                                                        autoCapitalize="none"
                                                        autoCorrect="off"
                                                        spellCheck={false}
                                                        aria-invalid={!!errors.username}
                                                        aria-describedby={errors.username ? 'username-error' : undefined}
                                                        placeholder="Enter your username"
                                                        className="pl-10 h-12 lg:h-11 text-base"
                                                    />
                                                </div>
                                                <InputError
                                                    id="username-error"
                                                    message={errors.username}
                                                />
                                            </div>

                                            <div className="grid gap-2 animate-in fade-in duration-150">
                                                <Label
                                                    htmlFor="password"
                                                    className="text-sm text-gray-700"
                                                >
                                                    Password
                                                </Label>
                                                <div className="relative">
                                                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 pointer-events-none" />
                                                    <Input
                                                        id="password"
                                                        type={
                                                            showPassword
                                                                ? 'text'
                                                                : 'password'
                                                        }
                                                        name="password"
                                                        required
                                                        autoComplete="current-password"
                                                        aria-invalid={!!errors.password}
                                                        aria-describedby={errors.password ? 'password-error' : undefined}
                                                        placeholder="Password"
                                                        className="pl-10 pr-11 lg:pr-10 text-black h-12 lg:h-11 text-base"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setShowPassword(
                                                                !showPassword,
                                                            )
                                                        }
                                                        aria-label={
                                                            showPassword
                                                                ? 'Hide password'
                                                                : 'Show password'
                                                        }
                                                        className="absolute right-1 lg:right-3 top-1/2 -translate-y-1/2 h-10 w-10 lg:h-auto lg:w-auto flex items-center justify-center text-gray-500 hover:text-gray-700 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 rounded-md cursor-pointer"
                                                    >
                                                        {showPassword ? (
                                                            <EyeOff className="h-4 w-4" />
                                                        ) : (
                                                            <Eye className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                <InputError
                                                    id="password-error"
                                                    message={errors.password}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between text-gray-700 flex-row sm:flex-row gap-3 sm:gap-4 animate-in fade-in duration-150">
                                                <div className="flex items-center space-x-3 text-gray-800">
                                                    <Checkbox
                                                        id="remember"
                                                        name="remember"
                                                        className="border-black data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-200 cursor-pointer"
                                                    />
                                                    <Label
                                                        htmlFor="remember"
                                                        className="text-sm cursor-pointer select-none"
                                                    >
                                                        Remember me
                                                    </Label>
                                                </div>
                                                {canResetPassword && (
                                                    <TextLink
                                                        href={request()}
                                                        className="text-sm text-black font-medium"
                                                    >
                                                        Forgot password?
                                                    </TextLink>
                                                )}
                                            </div>

                                            {/* Submit Button */}
                                            <Button
                                                type="submit"
                                                className={`mt-2 sm:mt-4 w-full rounded-full transition-all duration-200 h-12 lg:h-11 text-sm animate-in fade-in ${
                                                    lockoutSeconds > 0
                                                        ? 'bg-red-600/90 text-white cursor-not-allowed hover:bg-red-600/90'
                                                        : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                                                }`}
                                                disabled={
                                                    isValidating ||
                                                    isSuccess ||
                                                    lockoutSeconds > 0
                                                }
                                            >
                                                {isValidating ? (
                                                    <span className="flex items-center justify-center gap-2">
                                                        <Spinner />
                                                        <span>
                                                            Validating
                                                            credentials...
                                                        </span>
                                                    </span>
                                                ) : lockoutSeconds > 0 ? (
                                                    <span className="flex items-center justify-center gap-2">
                                                        <Lock className="h-4 w-4 animate-pulse" />
                                                        <span>
                                                            Locked (
                                                            {Math.floor(
                                                                lockoutSeconds /
                                                                    60,
                                                            )}
                                                            :
                                                            {(
                                                                lockoutSeconds %
                                                                60
                                                            )
                                                                .toString()
                                                                .padStart(
                                                                    2,
                                                                    '0',
                                                                )}
                                                            )
                                                        </span>
                                                    </span>
                                                ) : (
                                                    'Log in'
                                                )}
                                            </Button>
                                        </div>

                                        {canRegister && (
                                            <div className="text-center text-xs sm:text-sm text-slate-500 pt-2 animate-in fade-in duration-150">
                                                Don't have an account?{' '}
                                                <TextLink
                                                    href={register()}
                                                    prefetch
                                                    className="text-black font-medium hover:text-blue-600"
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
                </form>

                {status && (
                    <div className="absolute bottom-4 left-0 right-0 text-center text-sm font-medium text-slate-700">
                        {status}
                    </div>
                )}
            </main>
        </>
    );
}
