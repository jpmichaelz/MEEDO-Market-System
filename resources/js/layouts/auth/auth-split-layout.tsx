import { Button } from '@/components/ui/button';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowLeftFromLine } from 'lucide-react';

export default function AuthSplitLayout({ children, title }: AuthLayoutProps) {
    return (
        <main className="flex min-h-screen flex-col lg:flex-row overflow-hidden">
            {/* Left Panel - Soft Gray with Form */}
            <section className="w-full lg:w-1/2 bg-background flex items-center justify-center px-4 py-8 relative">
                <div className="w-full max-w-xl">
                    <Link
                        href={home()}
                        className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
                    >
                        <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 border-slate-200"
                        >
                            <ArrowLeftFromLine className="h-4 w-4" />
                            <span>Back to Home</span>
                        </Button>
                    </Link>
                    <div className="text-center mb-6 flex flex-col items-center">
                        <img
                            src="/Images/Logo.png"
                            alt="Meedo Logo"
                            className="relative max-w-28 mb-3"
                        />
                        <h1 className="text-gray-900 text-xl sm:text-2xl font-bold tracking-tight">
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
