import { Link, usePage } from '@inertiajs/react';
import { ArrowDown, Store } from 'lucide-react';
import { Button } from '../../components/ui/button';
import HeroBanner from './HeroBanner';

export default function Header() {

    const { url } = usePage();


    return (
        <>
            {url === '/' && <HeroBanner />}

            <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-white/90 backdrop-blur-md transition-all duration-300 supports-backdrop-filter:bg-white/60">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                            <Store className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-slate-900">
                            MEEDO
                        </span>
                    </Link>

                    {/* Navigation */}
                    <nav className="hidden items-center gap-8 md:flex">
                        {/* ABOUT Dropdown */}
                        <div className="group relative">
                            <span className="flex cursor-pointer items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
                                About
                                <ArrowDown className="h-3 w-3 transition-transform group-hover:rotate-180" />
                            </span>
                            <div className="invisible absolute left-0 mt-3 w-48 rounded-xl bg-white opacity-0 shadow-lg ring-1 ring-black/5 transition-all group-hover:visible group-hover:opacity-100">
                                <Link
                                    href="/#about"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    About MEEDO
                                </Link>
                                <Link
                                    href="/mission"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    Mission
                                </Link>
                                <Link
                                    href="/vision"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    Vision
                                </Link>
                                <Link
                                    href="/#partners"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    Partners & LGU
                                </Link>
                            </div>
                        </div>

                        {/* SOLUTIONS Dropdown */}
                        <div className="group relative">
                            <span className="flex cursor-pointer items-center gap-1 text-sm font-medium text-slate-600 hover:text-blue-600">
                                Solutions
                                <ArrowDown className="h-3 w-3 transition-transform group-hover:rotate-180" />
                            </span>
                            <div className="invisible absolute left-0 mt-3 w-56 rounded-xl bg-white opacity-0 shadow-lg ring-1 ring-black/5 transition-all group-hover:visible group-hover:opacity-100">
                                <Link
                                    href="/#vendors"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    For Vendors
                                </Link>
                                <Link
                                    href="/#admins"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    For Market Administrators
                                </Link>
                                <Link
                                    href="/#stalls"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    Stall Types
                                </Link>
                                <Link
                                    href="/#fees"
                                    className="block px-4 py-2 text-sm hover:bg-slate-50"
                                >
                                    Fees & Pricing
                                </Link>
                            </div>
                        </div>

                        {/* STATIC LINKS */}
                        <Link
                            href="/#policies"
                            className="text-sm font-medium text-slate-600 hover:text-blue-600"
                        >
                            Policies
                        </Link>
                        <Link
                            href="/#contact"
                            className="text-sm font-medium text-slate-600 hover:text-blue-600"
                        >
                            Contact
                        </Link>
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        <Link href="/login">
                            <Button
                                variant="ghost"
                                className="hidden cursor-pointer font-semibold text-slate-600 hover:text-blue-600 sm:inline-flex"
                            >
                                Sign In
                            </Button>
                        </Link>

                        <Link href="/register">
                            <Button className="cursor-pointer rounded-full bg-blue-600 px-6 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-blue-600/30">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>
        </>

    );
}
