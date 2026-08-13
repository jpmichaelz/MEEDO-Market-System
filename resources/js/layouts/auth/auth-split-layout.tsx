import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function AuthSplitLayout({ children, title }: AuthLayoutProps) {
    return (
        <main className="flex min-h-screen flex-col lg:flex-row overflow-hidden relative">
            {/* Top-Left Back Button with Bluish Background */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 animate-in fade-in duration-200">
                <Link
                    href={home()}
                    className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-3 py-1.5 text-xs font-medium shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/35 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                    <span>Back to Home</span>
                </Link>
            </div>

            {/* Left Panel - Soft Gray/Background with Form */}
            <section className="w-full lg:w-1/2 bg-background flex items-center justify-center px-3 py-4 sm:px-6 sm:py-6 relative">
                <div className="w-full max-w-lg">
                    <div className="text-center mb-3.5 sm:mb-4 flex flex-col items-center">
                        <img
                            src="/Images/Logo.png"
                            alt="Meedo Logo"
                            className="relative max-w-24 sm:max-w-26 mb-2"
                        />
                        <h1 className="text-gray-900 dark:text-white text-lg sm:text-xl font-bold tracking-tight">
                            {title || 'Create your account to get started'}
                        </h1>
                    </div>
                    <div className="space-y-0">{children}</div>
                </div>
            </section>

            {/* Right Panel - Cubes Background */}
            <section className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center min-h-screen">
                {/* Background: Visible Pattern + Smooth Gradient */}
                <div className="absolute inset-0 bg-[#0f172a]">
                    {/* 1. Gradient: Navy (Bottom) to Royal Blue (Top) */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#2563eb]" />

                    {/* 2. Increased Opacity: Makes the pattern stand out clearly */}
                    <div
                        className="absolute inset-0 opacity-[0.35]"
                        style={{
                            backgroundImage: `url('/images/cubes.png')`,
                            backgroundRepeat: 'repeat',
                        }}
                    />

                    {/* 3. Soft Glow for a modern, premium feel */}
                    <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-blue-500/20 blur-[150px]" />
                </div>

                {/* Register Image */}
                <img
                    src="/Images/MeedoRegisterNoLogo.png"
                    alt="MEEDO Register"
                    className="relative z-10 w-3/4 h-auto p-4 max-w-[85%] object-contain"
                />
            </section>
        </main>
    );
}
