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

            <div className="relative w-full max-w-md scale-[0.8]">
                {/* Highlighted login card */}
                <div className="flex flex-col gap-8 rounded-2xl border border-blue-100 bg-white p-8 shadow-xl shadow-blue-100/80 ring-1 ring-blue-50">
                    <div className="flex flex-col items-center gap-4">
                        <Link
                            href={home()}
                            className="flex items-center gap-2 font-semibold text-slate-900"
                        >
                            <SystemLogo />
                        </Link>

                        <div className="space-y-1 text-center text-slate-900">
                            <h1 className="text-2xl font-semibold">
                                {title || 'Welcome back'}
                            </h1>
                            <p className="text-sm text-slate-500">
                                {description ||
                                    'Enter your email to sign in to your account'}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
