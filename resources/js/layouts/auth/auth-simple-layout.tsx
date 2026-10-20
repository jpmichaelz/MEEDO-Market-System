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
            {/* Skip Link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-white text-xs font-semibold"
            >
                Skip to main content
            </a>

            {/* Background image */}
            <div className="absolute inset-0">
                <div
                    className="w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: 'url(/Images/PublicMarket.jpg)' }}
                />
                {/* Dark overlay for better text visibility */}
                <div className="absolute inset-0 bg-black/40" />
            </div>

            <main id="main-content" tabIndex={-1} className="relative w-full max-w-xl scale-[0.8] focus:outline-hidden">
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
            </main>
        </div>
    );
}
