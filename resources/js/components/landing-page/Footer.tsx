import { Link } from '@inertiajs/react';
import { MailIcon, MapPin, Phone, Store } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-slate-900 pt-16 pb-8 text-slate-400">
            <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                <div className="mb-12 grid gap-12 md:grid-cols-4">
                    <div className="col-span-1 md:col-span-2">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                                <Store className="h-5 w-5" />
                            </div>
                            <span className="text-xl font-bold text-white">
                                MEEDO
                            </span>
                        </div>
                        <p className="max-w-md text-sm leading-relaxed">
                            The Municipal Economic Enterprise Development Office
                            (MEEDO) System is a government initiative designed
                            to modernize public market operations, ensuring
                            transparency, efficiency, and economic growth.
                        </p>
                    </div>
                    <div>
                        <h4 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            Quick Links
                        </h4>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link
                                    href="#about"
                                    className="hover:text-blue-400"
                                >
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#services"
                                    className="hover:text-blue-400"
                                >
                                    Services
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/stalls"
                                    className="hover:text-blue-400"
                                >
                                    Available Stalls
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/login"
                                    className="hover:text-blue-400"
                                >
                                    Vendor Login
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div id="contact">
                        <h4 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
                            Contact
                        </h4>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start gap-3">
                                <MapPin className="h-5 w-5 shrink-0 text-blue-500" />
                                <span>Balingasag, 9005 Misamis Oriental</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone className="h-5 w-5 shrink-0 text-blue-500" />
                                <span>+63 (123) 456-7890</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <MailIcon className="h-5 w-5 shrink-0 text-blue-500" />
                                <span>contact@municipality.gov.ph</span>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-800 pt-8 text-center text-xs">
                    <p>
                        &copy; {new Date().getFullYear()} MEEDO Public Market
                        System. All Rights Reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
