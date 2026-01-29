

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
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-white px-4 py-6">
            {/* Subtle abstract background for a minimal, official feel */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-blue-100" />
                <div className="absolute right-0 top-1/3 h-32 w-32 rounded-full bg-yellow-100" />
                <div className="absolute bottom-0 left-1/4 h-24 w-64 bg-gradient-to-r from-blue-50 via-yellow-50 to-transparent" />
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
