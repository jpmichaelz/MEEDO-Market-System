import { Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowDown,
    Building2,
    Compass,
    Eye,
    FileSignature,
    FileText,
    Layers,
    LogIn,
    MenuIcon,
    PhoneCall,
    ShieldCheck,
    UserPlus,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import InstallShortcutButton from '@/components/InstallShortcutButton';
import { dashboard, home, login, mission, register, vision } from '@/routes';
import { dashboard as headDashboard } from '@/routes/head';
import { dashboard as msDashboard } from '@/routes/market-supervisor';
import { dashboard as rccDashboard } from '@/routes/rcc';
import { dashboard as vendorDashboard } from '@/routes/vendor';

import SystemLogo from './SystemLogo';

interface AuthUser {
    user_id: number;
    username: string;
    first_name: string | null;
    last_name: string | null;
    role: string;
    email: string | null;
    vendor?: {
        address: string;
        approval_status: string;
    } | null;
}

interface AuthProps {
    user: AuthUser | null;
}

interface PageProps {
    auth: AuthProps;
    [key: string]: unknown;
}

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);
    const { auth } = usePage<PageProps>().props;
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Prevent background scrolling when mobile menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const getDashboardUrl = () => {
        if (!auth.user?.role) return dashboard().url;

        switch (auth.user.role) {
            case 'head':
                return headDashboard().url;
            case 'vendor':
                return vendorDashboard().url;
            case 'market_supervisor':
                return msDashboard().url;
            case 'revenue_clerk_collector':
                return rccDashboard().url;
            default:
                return dashboard().url;
        }
    };

    const navLinks = [
        { name: 'About MEEDO', href: `${home().url}#about`, icon: Building2 },
        { name: 'Mission', href: mission().url, icon: Compass },
        { name: 'Vision', href: vision().url, icon: Eye },
        { name: 'Services', href: `${home().url}#services`, icon: Layers },
    ];

    const mobileSecondaryLinks = [
        { name: 'LOI Generator', href: '/loi-wizard', icon: FileSignature },
        { name: 'Market Policies', href: '/policy', icon: FileText },
        { name: 'Contact MEEDO', href: `${home().url}#contact`, icon: PhoneCall },
        { name: 'Vendor FAQ', href: `${home().url}#faq`, icon: ShieldCheck },
    ];

    return (
        <header
            className={`fixed top-0 z-50 w-full border-b border-gray-200/80 dark:border-slate-800 bg-background/90 backdrop-blur-md transition-all duration-300 ${scrolled ? 'h-14 shadow-sm md:h-16' : 'h-16 md:h-20'}`}
        >
            <div
                className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 sm:px-6 md:px-8 lg:px-12 ${scrolled ? 'h-14 md:h-16' : 'h-16 md:h-20'}`}
            >
                {/* Logo */}
                <Link
                    href={home().url}
                    className="flex items-center transition-all duration-300"
                    onClick={() => setIsOpen(false)}
                >
                    <div
                        className={`transition-all duration-300 origin-left flex flex-col items-start ${
                            scrolled ? 'scale-85 sm:scale-90' : 'scale-95 sm:scale-100'
                        }`}
                    >
                        <SystemLogo scrolled={scrolled} />
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <nav
                    className={`hidden items-center transition-all duration-300 md:flex ${scrolled ? 'gap-4 text-sm' : 'text-md gap-6'}`}
                >
                    <div className="group relative">
                        <span
                            className={`flex cursor-pointer items-center gap-1 font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                        >
                            About
                            <ArrowDown className="h-3 w-3 transition-transform group-hover:rotate-180" />
                        </span>
                        <div className="absolute top-full left-0 hidden w-48 rounded-xl bg-card pt-2 shadow-lg ring-1 ring-black/5 group-hover:block">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <Link
                        href="/policy"
                        className={`font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                    >
                        Policies
                    </Link>
                    <Link
                        href={`${home().url}#contact`}
                        className={`font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                    >
                        Contact
                    </Link>
                    <Link
                        href={`${home().url}#faq`}
                        className={`font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                    >
                        FAQ
                    </Link>
                </nav>

                {/* Desktop Auth */}
                <div className="hidden items-center gap-3 md:flex">
                    {!auth.user ? (
                        <>
                            {/* Login - Secondary */}
                            <Link
                                href={login().url}
                                prefetch={['mount', 'hover']}
                                className={`inline-flex items-center whitespace-nowrap rounded-lg border border-slate-300 bg-card font-medium text-slate-700 transition-all duration-300 hover:border-blue-500 hover:text-blue-600 hover:shadow-sm ${
                                    scrolled
                                        ? 'px-3 py-1.5 text-xs'
                                        : 'px-4 py-2 text-sm'
                                }`}
                            >
                                <LogIn
                                    className={`mr-2 ${
                                        scrolled ? 'h-3 w-3' : 'h-4 w-4'
                                    }`}
                                />
                                Log in
                            </Link>

                            {/* Register - Primary CTA */}
                            <Link
                                href={register().url}
                                prefetch={['mount', 'hover']}
                                className={`inline-flex items-center whitespace-nowrap rounded-lg bg-blue-600 font-medium text-white shadow-sm transition-all duration-300 hover:bg-blue-700 hover:shadow-md ${
                                    scrolled
                                        ? 'px-3 py-1.5 text-xs'
                                        : 'px-4 py-2 text-sm'
                                }`}
                            >
                                <UserPlus
                                    className={`mr-2 ${
                                        scrolled ? 'h-3 w-3' : 'h-4 w-4'
                                    }`}
                                />
                                Register
                            </Link>
                        </>
                    ) : (
                        <Link
                            href={getDashboardUrl()}
                            className={`inline-flex items-center rounded-lg bg-blue-600 font-medium text-white shadow-sm transition-all duration-300 hover:bg-blue-700 hover:shadow-md ${
                                scrolled
                                    ? 'px-3 py-1.5 text-xs'
                                    : 'px-4 py-2 text-sm'
                            }`}
                        >
                            Dashboard
                        </Link>
                    )}
                </div>

                {/* Mobile Header Actions (Install + Toggle) */}
                <div className="flex items-center gap-2 md:hidden">
                    {!auth.user && (
                        <Link
                            href={login().url}
                            className="inline-flex items-center rounded-lg border border-slate-300/80 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
                        >
                            <LogIn className="mr-1 h-3.5 w-3.5" />
                            Log in
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-slate-700 shadow-xs transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95"
                    >
                        {isOpen ? (
                            <X className="h-5 w-5 text-slate-800" />
                        ) : (
                            <MenuIcon className="h-5 w-5 text-slate-800" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Drawer & Backdrop */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop Overlay */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 top-[3.5rem] sm:top-16 z-40 bg-slate-950/50 backdrop-blur-xs md:hidden"
                        />

                        {/* Mobile Drawer Content */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="fixed inset-x-0 top-[3.5rem] sm:top-16 z-50 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-slate-200 bg-white px-5 pt-4 pb-8 shadow-2xl backdrop-blur-xl md:hidden"
                        >
                            {/* Main Sections */}
                            <div className="mb-2">
                                <div className="text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                                    Navigation
                                </div>
                                <div className="mt-2.5 grid grid-cols-2 gap-2">
                                    {navLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            onClick={() => setIsOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700 active:scale-[0.98]"
                                        >
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-600">
                                                <link.icon className="h-3.5 w-3.5" />
                                            </div>
                                            <span className="truncate">{link.name}</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Secondary Links */}
                            <div className="mt-4 mb-5">
                                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                    Resources & Support
                                </div>
                                <div className="mt-2.5 grid grid-cols-1 gap-1.5">
                                    {mobileSecondaryLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            onClick={() => setIsOpen(false)}
                                            className="flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <link.icon className="h-4 w-4 text-slate-400" />
                                                <span>{link.name}</span>
                                            </div>
                                            <span className="text-slate-300">→</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Authentication & Quick Action Buttons */}
                            <div className="space-y-2.5 border-t border-slate-200/80 pt-4">
                                {auth.user ? (
                                    <Link
                                        href={getDashboardUrl()}
                                        onClick={() => setIsOpen(false)}
                                        className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.99]"
                                    >
                                        Go to Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        {/* PWA Install Button */}
                                        <InstallShortcutButton className="inline-flex h-11 w-full items-center justify-center rounded-xl font-medium text-xs shadow-xs transition-all hover:shadow-sm" />

                                        <div className="grid grid-cols-2 gap-2 pt-1">
                                            <Link
                                                href={login().url}
                                                prefetch="hover"
                                                onClick={() => setIsOpen(false)}
                                                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 shadow-xs transition-all hover:border-blue-500 hover:text-blue-600"
                                            >
                                                <LogIn className="mr-1.5 h-3.5 w-3.5" />
                                                Log in
                                            </Link>

                                            <Link
                                                href={register().url}
                                                prefetch="hover"
                                                onClick={() => setIsOpen(false)}
                                                className="inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 text-xs font-semibold text-white shadow-xs transition-all hover:bg-blue-700"
                                            >
                                                <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                                                Register
                                            </Link>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Bottom Tag */}
                            <div className="mt-5 text-center text-[11px] text-slate-400">
                                LGU Balingasag Municipal Economic Enterprise
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </header>
    );
}
