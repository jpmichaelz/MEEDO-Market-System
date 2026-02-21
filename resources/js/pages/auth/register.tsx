import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { home, login } from '@/routes';
import { store } from '@/routes/register';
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
import SystemLogo from '../Landing-Page/SystemLogo';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    return (
        <>
            <Head title="Register" />
            <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-slate-100 px-4 py-2">
                {/* Subtle abstract background for a minimal, official feel */}
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-16 -left-16 h-40 w-40 rounded-full bg-blue-100" />
                    <div className="absolute top-1/3 right-0 h-32 w-32 rounded-full bg-yellow-100" />
                    <div className="absolute bottom-0 left-1/4 h-24 w-64 bg-gradient-to-r from-blue-50 via-yellow-50 to-transparent" />
                </div>

                <div className="relative w-full max-w-2xl scale-[0.9]">
                    {/* Single column layout */}
                    <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-xl ring-1 shadow-blue-100/80 ring-blue-50">
                        {/* Back button in top left of container */}
                        <Link
                            href={home()}
                            className="absolute top-6 left-6 z-10"
                        >
                            <Button className="bg-blue-600 text-white hover:bg-blue-700">
                                <ArrowLeftFromLine className="mr-2 h-3 w-3" />
                                Back
                            </Button>
                        </Link>
                        {/* Logo and branding */}
                        <div className="flex flex-col items-center gap-4">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-2 text-center font-semibold text-slate-900"
                            >
                                <div className="scale-150 transform">
                                    <SystemLogo />
                                </div>
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="text-2xl font-bold text-slate-900">
                                    Create Account
                                </h1>
                                <p className="mx-auto max-w-xs text-sm text-slate-600">
                                    Join the MEEDO Market System and start
                                    managing your market operations.
                                </p>
                            </div>
                        </div>

                        {/* Register form with two-column inputs */}
                        <div className="space-y-4">
                            <Form
                                {...store.form()}
                                resetOnSuccess={[
                                    'password',
                                    'password_confirmation',
                                ]}
                                disableWhileProcessing
                                className="flex flex-col gap-6"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="grid gap-2">
                                                <Label htmlFor="first_name">
                                                    First Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="name"
                                                        type="text"
                                                        required
                                                        autoFocus
                                                        tabIndex={1}
                                                        autoComplete="first_name"
                                                        name="first_name"
                                                        placeholder="First Name"
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.first_name}
                                                    className="mt-2"
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="last_name">
                                                    Last Name
                                                </Label>
                                                <div className="relative">
                                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="last_name"
                                                        type="text"
                                                        required
                                                        autoFocus
                                                        tabIndex={1}
                                                        autoComplete="last_name"
                                                        name="last_name"
                                                        placeholder="Last Name"
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.last_name}
                                                    className="mt-2"
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="email">
                                                    Email
                                                </Label>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="email"
                                                        type="email"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="email"
                                                        name="email"
                                                        placeholder="email@example.com"
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.email}
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="address">
                                                    Address
                                                </Label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                    <Input
                                                        id="address"
                                                        type="text"
                                                        required
                                                        tabIndex={2}
                                                        autoComplete="address"
                                                        name="address"
                                                        placeholder="address"
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <InputError
                                                    message={errors.address}
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="password">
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
                                                        required
                                                        tabIndex={3}
                                                        autoComplete="new-password"
                                                        name="password"
                                                        placeholder="Password"
                                                        className="pl-10 pr-10"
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

                                            <div className="grid gap-2">
                                                <Label htmlFor="password_confirmation">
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
                                                        required
                                                        tabIndex={4}
                                                        autoComplete="new-password"
                                                        name="password_confirmation"
                                                        placeholder="Confirm password"
                                                        className="pl-10 pr-10"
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

                                            <div className="md:col-span-2">
                                                <Button
                                                    type="submit"
                                                    className="mt-2 w-full rounded-2 bg-blue-600 text-white hover:bg-blue-700"
                                                    tabIndex={5}
                                                    data-test="register-user-button"
                                                    disabled={processing}
                                                >
                                                    {processing && <Spinner />}
                                                    Create account
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="text-center text-sm text-muted-foreground">
                                            Already have an account?{' '}
                                            <TextLink
                                                href={login()}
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
