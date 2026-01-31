import { Link } from '@inertiajs/react';
import { ArrowDown, MenuIcon, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/button';
import SystemLogo from './SystemLogo';

export default function Header() {
    const [isOpen, setIsOpen] = useState(false);

    const navLinks = [
        { name: 'About MEEDO', href: '/#about' },
        { name: 'Mission', href: '/#mission' },
        { name: 'Vision', href: '/#vision' },
        { name: 'Partners & LGU', href: '/#partners' },
    ];

    const solutionLinks = [
        { name: 'For Vendors', href: '/#vendors' },
        { name: 'For Market Administrators', href: '/#admins' },
        { name: 'Stall Types', href: '/#stalls' },
        { name: 'Fees & Pricing', href: '/#fees' },
    ];

    return (
        <header className="fixed top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:h-20 md:px-8 lg:px-12">
                {/* Logo */}
                <Link href="/" className="flex flex-col">
                    <SystemLogo />
                    <span className="hidden text-xs font-medium text-gray-600 md:block">
                        Municipal Economic Enterprise Development Office
                    </span>
                    <span className="text-xs font-medium text-gray-600 md:hidden">
                        MEEDO
                    </span>
                </Link>

                {/* Desktop / Tablet Navigation */}
                <nav className="hidden items-center gap-6 md:flex">
                    {/* About */}
                    <div className="group relative">
                        <span className="text-md flex cursor-pointer items-center gap-1 font-medium text-slate-600 hover:text-blue-600">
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

                    {/* Solutions */}
                    <div className="group relative">
                        <span className="text-md flex cursor-pointer items-center gap-1 font-medium text-slate-600 hover:text-blue-600">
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
                        className="text-md font-medium text-slate-600 hover:text-blue-600"
                    >
                        Policies
                    </Link>
                    <Link
                        href="/#contact"
                        className="text-md font-medium text-slate-600 hover:text-blue-600"
                    >
                        Contact
                    </Link>
                </nav>

                {/* Actions */}
                <div className="hidden items-center gap-3 md:flex">
                    <Link href="/login">
                        <Button
                            variant="ghost"
                            className="font-semibold text-slate-600 hover:text-blue-600"
                        >
                            Sign In
                        </Button>
                    </Link>
                    <Link href="/register">
                        <Button className="cursor-pointer rounded-full bg-blue-900 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800">
                            Get Started
                        </Button>
                    </Link>
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="rounded-md p-2 text-gray-600 hover:bg-gray-500 md:hidden"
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
                            className="block py-2 text-gray-700"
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
                            className="block py-2 text-gray-700"
                        >
                            {link.name}
                        </Link>
                    ))}

                    <div className="pt-4">
                        <Link
                            href="/#policies"
                            className="block py-2 text-gray-700"
                        >
                            Policies
                        </Link>
                        <Link
                            href="/#contact"
                            className="block py-2 text-gray-700"
                        >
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
