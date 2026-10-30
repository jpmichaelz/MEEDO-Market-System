import { Link } from '@inertiajs/react';
import {
    Clock,
    ExternalLink,
    FileText,
    MailIcon,
    MapPin,
    Phone,
    ShieldCheck,
} from 'lucide-react';

import { home, login } from '@/routes';
import SystemLogo from './SystemLogo';

export default function Footer() {
    return (
        <footer className="border-t border-slate-200/90 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950 text-slate-600 dark:text-slate-400 transition-colors duration-300">
            {/* Upper Footer Section */}
            <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
                <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
                    {/* Brand & Mission Column */}
                    <div className="flex flex-col items-start lg:col-span-4">
                        <div className="mb-2.5">
                            <SystemLogo />
                        </div>
                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            The Municipal Economic Enterprise Development Office (MEEDO)
                            digitally modernizes public market operations in Balingasag —
                            ensuring transparency, stall lease compliance, and economic efficiency.
                        </p>

                        <div className="mt-3.5 sm:mt-5 flex items-center gap-2 rounded-xl border border-slate-200/90 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-2xs backdrop-blur-md">
                            <ShieldCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                            <span>Official LGU Balingasag Enterprise System</span>
                        </div>
                    </div>

                    {/* Navigation Links Column */}
                    <div className="grid grid-cols-2 sm:grid-cols-1 lg:col-span-2 gap-4 sm:gap-0">
                        <div>
                            <h4 className="mb-2.5 sm:mb-3 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-slate-200">
                                Quick Links
                            </h4>
                            <ul className="space-y-1.5 text-xs sm:text-sm">
                                <li>
                                    <Link
                                        href={`${home().url}#about`}
                                        className="inline-block py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        About MEEDO
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={`${home().url}#services`}
                                        className="inline-block py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        Market Services
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/loi-wizard"
                                        className="inline-flex items-center gap-1 py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        LOI Generator <ExternalLink className="h-3 w-3 text-slate-400 dark:text-slate-500" />
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={login().url}
                                        prefetch
                                        className="inline-block py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        Vendor Portal Login
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Policies & Governance Column */}
                    <div className="lg:col-span-3 sm:col-span-6">
                        <h4 className="mb-2.5 sm:mb-3 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-slate-200">
                            Governance & Policies
                        </h4>
                        <ul className="space-y-1.5 text-xs sm:text-sm">
                            <li>
                                <Link
                                    href="/policy"
                                    className="inline-flex items-center gap-1.5 py-0.5 font-medium text-blue-600 dark:text-blue-400 transition-colors hover:text-blue-700 dark:hover:text-blue-300"
                                >
                                    <FileText className="h-3.5 w-3.5" />
                                    Payment Overdue & Kick Policy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/policy#general"
                                    className="inline-block py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                >
                                    Stall Lease Regulations
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/policy#appeals"
                                    className="inline-block py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                >
                                    Financial Hardship Appeals
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={`${home().url}#faq`}
                                    className="inline-block py-0.5 text-slate-600 dark:text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                >
                                    Vendor FAQ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact & Hours Column */}
                    <div id="contact" className="scroll-mt-20 lg:col-span-3">
                        <h4 className="mb-2.5 sm:mb-3 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-slate-200">
                            MEEDO Head Office
                        </h4>
                        <ul className="space-y-2 text-xs sm:text-sm">
                            <li className="flex items-start gap-2.5 text-slate-600 dark:text-slate-300">
                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                                <span>Public Market Complex, Balingasag, 9005 Misamis Oriental</span>
                            </li>
                            <li className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                                <Phone className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                                <span>+63 (088) 123-4567</span>
                            </li>
                            <li className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                                <MailIcon className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                                <span>meedo@balingasag.gov.ph</span>
                            </li>
                            <li className="flex items-center gap-2.5 pt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                <Clock className="h-3.5 w-3.5 shrink-0 text-amber-500 dark:text-amber-400" />
                                <span>Mon - Fri: 8:00 AM - 5:00 PM</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Embedded Map Container */}
                <div className="mt-6 sm:mt-8 rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/60 p-2.5 sm:p-3.5 shadow-2xs backdrop-blur-md">
                    <div className="mb-2 sm:mb-2.5 flex items-center justify-between">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-300 flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                            Balingasag Public Market Location
                        </h5>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">Google Maps Preview</span>
                    </div>

                    <div className="overflow-hidden rounded-lg sm:rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-inner">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3943.4786400273474!2d124.77499002352508!3d8.740953843434408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32ffe1f426230139%3A0x555a5124ca6aa7aa!2sBalingasag%20Public%20Market%2C%20Balingasag%2C%209005%20Misamis%20Oriental!5e0!3m2!1sen!2sph!4v1769696688067!5m2!1sen!2sph"
                            className="h-36 sm:h-44 w-full border-0"
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Balingasag Public Market Google Maps location"
                        />
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-6 sm:mt-8 flex flex-col items-center justify-between gap-3 sm:gap-4 border-t border-slate-200/80 dark:border-slate-800/80 pt-5 sm:pt-6 text-center sm:text-left text-xs sm:flex-row text-slate-500 dark:text-slate-400">
                    <p>
                        &copy; {new Date().getFullYear()} MEEDO Public Market System — Municipality of Balingasag. All Rights Reserved.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                        <Link href="/policy" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-slate-200 transition-colors py-1">
                            Payment Policy
                        </Link>
                        <Link href="/policy#general" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-slate-200 transition-colors py-1">
                            Lease Terms
                        </Link>
                        <a href="#about" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-1">
                            Back to Top ↑
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
