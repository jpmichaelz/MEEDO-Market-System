import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps, SharedData } from '@/types';

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage<SharedData>().props;

    return (
        <div className="relative grid min-h-svh bg-slate-50 lg:grid-cols-2">
            {/* Left panel */}
            <div className="relative hidden items-center justify-start bg-slate-50 lg:flex">
                {/* Soft background accent */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-indigo-50" />

                {/* SVG Illustration */}
                <img
                    src="/Images/LoginPageImg.png"
                    alt="Login illustration"
                    className="relative z-10 h-full w-auto object-cover"
                />

                {/* Optional branding text */}
                <div className="absolute bottom-12 left-12 right-12 z-10">
                    <h2 className="text-2xl font-semibold text-slate-900">
                        Collaborate smarter
                    </h2>
                    <p className="mt-2 max-w-sm text-sm text-slate-600">
                        Secure access to your business tools and conversations.
                    </p>
                </div>
            </div>

            {/* Right panel */}
            <div className="flex items-center justify-center px-4 py-10 lg:px-8 lg:py-0">
                <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white/95 p-8 shadow-lg shadow-slate-200/80 backdrop-blur scale-90 md:scale-80">
                    <div className="flex flex-col space-y-8">
                        {/* Logo (all screens) */}
                        <Link
                            href={home()}
                            className="flex items-center justify-center"
                        >
                            <AppLogoIcon className="mr-2 size-8 fill-current text-blue-600" />
                            <span className="text-lg font-semibold text-slate-900">
                                {name}
                            </span>
                        </Link>

                        {/* Title & description */}
                        <div className="flex flex-col items-start gap-1 text-left sm:items-center sm:text-center">
                            <h1 className="text-xl font-semibold text-slate-900">
                                {title}
                            </h1>
                            <p className="text-sm text-balance text-muted-foreground">
                                {description}
                            </p>
                        </div>

                        {/* Form */}
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
