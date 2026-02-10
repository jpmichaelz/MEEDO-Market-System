import { Link, usePage } from '@inertiajs/react';
import { ArrowDown, MenuIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import UserDropdown from '@/components/UserDropdown';
import { Button } from '../../components/ui/button';
import SystemLogo from './SystemLogo';

interface AuthUser {
    id: number;
    name: string;
    role: string;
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

    const navLinks = [
        { name: 'About MEEDO', href: '/#about' },
        { name: 'Mission', href: '/mission' },
        { name: 'Vision', href: '/vision' },
        { name: 'Services', href: '/#services' },
    ];

    const solutionLinks = [
        { name: 'For Vendors', href: '/#vendors' },
        { name: 'For Market Administrators', href: '/#admins' },
        { name: 'Stall Types', href: '/#stalls' },
        { name: 'Fees & Pricing', href: '/#fees' },
    ];

    return (
        <header
            className={`fixed top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-md transition-all duration-300 ${scrolled ? 'h-14 shadow-sm md:h-16' : 'h-16 md:h-20'}`}
        >
            <div
                className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 md:px-8 lg:px-12 ${scrolled ? 'h-14 md:h-16' : 'h-16 md:h-20'}`}
            >
                {/* Logo */}
                <Link
                    href="/"
                    className="flex flex-col transition-all duration-300"
                >
                    <div
                        className={`transition-transform duration-300 ${
                            scrolled ? 'scale-90' : 'scale-100'
                        }`}
                    >
                        <SystemLogo />
                    </div>

                    <span
                        className={`hidden overflow-hidden font-medium text-gray-600 transition-all duration-300 md:block ${scrolled ? 'h-0 text-[10px] opacity-0' : 'h-auto text-xs opacity-100'}`}
                    >
                        Municipal Economic Enterprise Development Office
                    </span>

                    <span
                        className={`font-medium text-gray-600 transition-all duration-300 md:hidden ${scrolled ? 'text-[10px]' : 'text-xs'}`}
                    >
                        MEEDO
                    </span>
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
                        <div className="absolute top-full left-0 hidden w-48 rounded-xl bg-white pt-2 shadow-lg ring-1 ring-black/5 group-hover:block">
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

                    <div className="group relative">
                        <span
                            className={`flex cursor-pointer items-center gap-1 font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                        >
                            Solutions
                            <ArrowDown className="h-3 w-3 transition-transform group-hover:rotate-180" />
                        </span>
                        <div className="absolute top-full left-0 hidden w-56 rounded-xl bg-white pt-2 shadow-lg ring-1 ring-black/5 group-hover:block">
                            {solutionLinks.map((link) => (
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
                        href="/#policies"
                        className={`font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                    >
                        Policies
                    </Link>
                    <Link
                        href="/#contact"
                        className={`font-medium text-slate-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-sm' : 'text-md'}`}
                    >
                        Contact
                    </Link>
                </nav>

                {/* Auth */}
                <div className="flex items-center gap-4">
                    {auth.user ? (
                        <div className="relative">
                            <UserDropdown
                                scrolled={scrolled}
                                user={auth.user}
                            />
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                href="/login"
                                className={`font-medium text-gray-600 transition-all duration-300 hover:text-blue-600 ${scrolled ? 'text-xs' : 'text-sm'}`}
                            >
                                Log in
                            </Link>
                            <Link
                                href="/register"
                                className={`rounded-full bg-blue-600 font-medium text-white transition-all duration-300 hover:bg-blue-700 ${scrolled ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}`}
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden"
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
                <div className="border-t bg-white px-4 pb-6 md:hidden">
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

                    <div className="pt-4 text-xs font-bold text-blue-600 uppercase">
                        Solutions
                    </div>
                    {solutionLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="block py-2"
                        >
                            {link.name}
                        </Link>
                    ))}

                    <div className="pt-4">
                        <Link href="/#policies" className="block py-2">
                            Policies
                        </Link>
                        <Link href="/#contact" className="block py-2">
                            Contact
                        </Link>
                        <Link href="/login">
                            <Button
                                variant="ghost"
                                className="mt-2 w-full justify-start"
                            >
                                Sign In
                            </Button>
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}
