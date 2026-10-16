import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSplitLayout({ children, title }: AuthLayoutProps) {
    return (
        <main className="flex min-h-[100dvh] flex-col lg:flex-row overflow-x-hidden relative">
            {/* Accessible skip link for keyboard & screen reader navigation */}
            <a
                href="#main-register-form"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-slate-900 focus:font-semibold focus:text-xs focus:rounded-md focus:shadow-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
            >
                Skip to main content
            </a>

            {/* Top-Left Back Button with Smooth Hover Transition */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 animate-in fade-in duration-200">
                <Link
                    href={home()}
                    className="group inline-flex items-center gap-1.5 rounded-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer"
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                    <span>Back to Home</span>
                </Link>
            </div>

            {/* Left Panel - Compact Header & Form Container */}
            <section className="w-full lg:w-1/2 bg-background flex flex-col justify-center py-4 px-4 sm:py-5 sm:px-8 lg:py-4 lg:px-10 xl:px-12 relative min-h-[100dvh]">
                <div className="w-full max-w-xl lg:max-w-[520px] mx-auto flex flex-col justify-center">
                    {/* Compact Header */}
                    <div className="text-center mb-2.5 sm:mb-3 lg:mb-2.5 flex flex-col items-center shrink-0">
                        <img
                            src="/Images/Logo.png"
                            alt="Meedo Logo"
                            className="relative max-w-[68px] sm:max-w-[76px] lg:max-w-[72px] mb-1 object-contain"
                        />
                        <h1 className="text-gray-900 dark:text-white text-base sm:text-lg lg:text-base font-bold tracking-tight">
                            {title || 'Create your account to get started'}
                        </h1>
                    </div>

                    {/* Form Body */}
                    <div id="main-register-form" className="w-full">{children}</div>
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
                            backgroundImage: `url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEMAAABkCAMAAADqvX3PAAAAKlBMVEUAAADX19fX19fBwcHT09PX19fW1tbT09PW1tbV1dXOzs7Ozs7BwcHV1dX5uIg2AAAADnRSTlMAPQAKH0czAAApFAAAAHys1goAAAHwSURBVHja7ZfdcuMwCEb1GUIDcd//dZuk2n5rZzCKOzuzFzo3+XNOBAIHtQosxwi0XUw/jjh2qN1pVzV43FJwJIDLuq5tvaNmzxeEZI5wWP/p9v0gypgGYhGH8fL28yyM7ycOJkFlJW3tZDHhRdBjIO22JR6a1BGMgTAWopvr6BC1jSB1MDWyXYfvkpDlg4iiV83lITiuoXZL+U4/ltcNq2MhogaYBWMYjYU8HHfSRdTrCIOLYImemrfz8dMO6DlVGYyFMWz3tmuGY6GgO1ikXVM51JDXurBO0nyEcyPTnvOXvmyb0hzqfV64jUUYw47Re9CZe6EbeC+M39+TcfK/gTFZuxZgOSag7aMASwGkrQW1Y2lLwXRMx3RMx3T8Pw67FpSOcA5RCccOcTMNL05aRw7Fn2kizA7+1VNH6ENAOBgOxiIK888dHPVqh+Q/yeknzQfHkhx+nqyjT0QFzDUd2Skp53lp7PdFnEkYIhzQv/KRzJUV0QdDSON5+S14CEW0vqSTiAPWWDknCLsY0BZxnNP0L/Z9YQEO8yznXZ2yNwfgTu7rNFgj9aamvS9eZljMTNOeoybSGNwQkvZ+3XrCU07t4HmWSBjDLBzEwdSzhMYcRPRZNYmgdjA1FyahcKQIqpKZs8N0TMd0TMd0/BvHF8n9f8tHo7HcAAAAAElFTkSuQmCC')`,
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
