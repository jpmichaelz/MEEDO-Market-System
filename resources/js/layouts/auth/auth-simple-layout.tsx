import { Link } from '@inertiajs/react';

import SystemLogo from '@/pages/Landing-Page/SystemLogo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-6">
            {/* Background image */}
            <div className="absolute inset-0">
                <div
                    className="w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: 'url(/Images/PublicMarket.jpg)' }}
                />
                {/* Dark overlay for better text visibility */}
                <div className="absolute inset-0 bg-black/40" />
            </div>

            <div className="relative w-full max-w-xl scale-[0.8]">
                {/* Login card - no glowing effects */}
                <div className="flex flex-col gap-10 rounded-2xl border border-gray-200 bg-white p-12 shadow-lg">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex items-center gap-2 font-semibold text-slate-900"
                        >
                            <SystemLogo />
                        </Link>

                        <div className="space-y-2 text-center text-slate-900">
                            <h1 className="text-2xl font-semibold">
                                {title || 'Welcome back'}
                            </h1>
                            <p className="text-base text-slate-500">
                                {description ||
                                    'Enter your email to sign in to your account'}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-8">{children}</div>
                </div>
            </div>
        </div>
    );
}
