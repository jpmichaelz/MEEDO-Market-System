import { Link } from '@inertiajs/react';
import { ArrowLeftFromLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({ children, title }: AuthLayoutProps) {
    return (
        <main className="flex min-h-screen flex-col lg:flex-row overflow-hidden">
            {/* Left Panel - Soft Gray with Form */}
            <section className="w-full lg:w-3/5 bg-background flex items-center justify-center px-4 py-4">
                <div className="w-full max-w-xl">
                    <Link
                        href={home()}
                        className="absolute top-4 left-6 z-10 sm:top-4 sm:left-4"
                    >
                        <Button className="bg-blue-900 text-white hover:bg-blue-800 px-3 py-2 sm:px-4">
                            <ArrowLeftFromLine className="mr-1 h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Back</span>
                        </Button>
                    </Link>
                    <div className="text-center mb-4 -mt-4 flex flex-col items-center">
                        <img
                            src="/Images/Logo.png"
                            alt="Meedo Logo"
                            className="relative max-w-32 mb-4"
                        />
                        <p className="text-gray-600 text-lg sm:text-xl font-bold">
                            {title || 'Create your account to get started'}
                        </p>
                    </div>
                    <div className="space-y-0">{children}</div>
                </div>
            </section>

            {/* Right Panel - Cubes Background */}
            <section className="w-full lg:w-3/5 relative overflow-hidden flex items-center justify-center">
                {/* Background: Visible Pattern + Smooth Gradient */}
                <div className="absolute inset-0 bg-[#0f172a]">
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

                {/* Register Image */}
                <img
                    src="/Images/MeedoRegisterNoLogo.png"
                    alt="MEEDO Register"
                    className="relative z-10 w-3/4 h-auto p-4 max-w-[90%]"
                />
            </section>
        </main>
    );
}
