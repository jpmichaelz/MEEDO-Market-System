import { Link, usePage } from '@inertiajs/react';
import { ArrowDown, LogIn, MenuIcon, UserPlus, X } from 'lucide-react';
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
        { name: 'About MEEDO', href: `${home().url}#about` },
        { name: 'Mission', href: mission().url },
        { name: 'Vision', href: vision().url },
        { name: 'Services', href: `${home().url}#services` },
    ];

    return (
        <header
            className={`fixed top-0 z-50 w-full border-b border-gray-200 bg-background/90 backdrop-blur-md transition-all duration-300 ${scrolled ? 'h-14 shadow-sm md:h-16' : 'h-16 md:h-20'}`}
        >
            <div
                className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 md:px-8 lg:px-12 ${scrolled ? 'h-14 md:h-16' : 'h-16 md:h-20'}`}
            >
                {/* Logo */}
                <Link
                    href={home().url}
                    className="flex items-center transition-all duration-300"
                >
                    <div
                        className={`transition-all duration-300 origin-left flex flex-col items-start ${
                            scrolled ? 'scale-90' : 'scale-100'
                        }`}
                    >
                        {/* We use 'items-start' here to override the external 
            visual centering without touching the file itself */}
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

                {/* Auth */}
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

                {/* Mobile Toggle */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="rounded p-2 text-gray-600 hover:bg-gray-100 md:hidden"
                >
                    {isOpen ? (
                        <X className="h-6 w-6" />
                    ) : (
                        <MenuIcon className="h-6 w-6" />
                    )}
                </button>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="border-t bg-card px-4 pb-6 md:hidden">
                    <div className="pt-4 text-xs font-bold text-blue-600 uppercase">
                        About
                    </div>
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="block py-2"
                        >
                            {link.name}
                        </Link>
                    ))}

                    <div className="pt-4 space-y-3">
                        <Link href="/policy" className="block py-2">
                            Policies
                        </Link>
                        <Link
                            href={`${home().url}#contact`}
                            className="block py-2"
                        >
                            Contact
                        </Link>
                        {auth.user && (
                            <Link
                                href={getDashboardUrl()}
                                className="inline-flex items-center rounded-lg bg-blue-600 font-medium text-white shadow-sm transition-all duration-300 hover:bg-blue-700 hover:shadow-md px-4 py-2 text-sm w-full justify-center"
                            >
                                Dashboard
                            </Link>
                        )}
                        {!auth.user && (
                            <>
                                {/* PWA Install Button - Mobile Only */}
                                <InstallShortcutButton className="inline-flex items-center rounded-lg font-medium shadow-sm transition-all duration-300 hover:shadow-md px-4 py-2 text-sm w-full justify-center" />

                                {/* Login - Secondary */}
                                <Link
                                    href={login().url}
                                    prefetch="hover"
                                    className="inline-flex items-center rounded-lg border border-slate-300 bg-white font-medium text-slate-700 transition-all duration-300 hover:border-blue-500 hover:text-blue-600 hover:shadow-sm px-4 py-2 text-sm w-full justify-center"
                                >
                                    <LogIn className="mr-2 h-4 w-4" />
                                    Log in
                                </Link>

                                {/* Register - Primary CTA */}
                                <Link
                                    href={register().url}
                                    prefetch="hover"
                                    className="inline-flex items-center rounded-lg bg-blue-600 font-medium text-white shadow-sm transition-all duration-300 hover:bg-blue-700 hover:shadow-md px-4 py-2 text-sm w-full justify-center"
                                >
                                    <UserPlus className="mr-2 h-4 w-4" />
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
