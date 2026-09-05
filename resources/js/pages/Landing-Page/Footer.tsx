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
        <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-400">
            {/* Upper Footer Section */}
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-12">
                    {/* Brand & Mission Column */}
                    <div className="flex flex-col items-start lg:col-span-4">
                        <div className="mb-4">
                            <SystemLogo />
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                            The Municipal Economic Enterprise Development Office (MEEDO)
                            digitally modernizes public market operations in Balingasag —
                            ensuring transparency, stall lease compliance, and economic efficiency.
                        </p>

                        <div className="mt-6 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 backdrop-blur-md">
                            <ShieldCheck className="h-4 w-4 text-blue-400" />
                            <span>Official LGU Balingasag Enterprise System</span>
                        </div>
                    </div>

                    {/* Navigation Links Column */}
                    <div className="lg:col-span-2 sm:col-span-6">
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-200">
                            Quick Links
                        </h4>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link
                                    href={`${home().url}#about`}
                                    className="transition-colors hover:text-blue-400"
                                >
                                    About MEEDO
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={`${home().url}#services`}
                                    className="transition-colors hover:text-blue-400"
                                >
                                    Market Services
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/loi-wizard"
                                    className="inline-flex items-center gap-1 transition-colors hover:text-blue-400"
                                >
                                    LOI Generator <ExternalLink className="h-3 w-3 text-slate-500" />
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={login().url}
                                    prefetch
                                    className="transition-colors hover:text-blue-400"
                                >
                                    Vendor Portal Login
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Policies & Governance Column */}
                    <div className="lg:col-span-3 sm:col-span-6">
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-200">
                            Governance & Policies
                        </h4>
                        <ul className="space-y-2.5 text-sm">
                            <li>
                                <Link
                                    href="/policy"
                                    className="inline-flex items-center gap-1.5 font-medium text-blue-400 transition-colors hover:text-blue-300"
                                >
                                    <FileText className="h-3.5 w-3.5" />
                                    Payment Overdue & Kick Policy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/policy#general"
                                    className="transition-colors hover:text-blue-400"
                                >
                                    Stall Lease Regulations
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/policy#appeals"
                                    className="transition-colors hover:text-blue-400"
                                >
                                    Financial Hardship Appeals
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={`${home().url}#faq`}
                                    className="transition-colors hover:text-blue-400"
                                >
                                    Vendor FAQ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact & Hours Column */}
                    <div className="lg:col-span-3">
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-200">
                            MEEDO Head Office
                        </h4>
                        <ul className="space-y-3 text-sm">
                            <li className="flex items-start gap-3">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                                <span>Public Market Complex, Balingasag, 9005 Misamis Oriental</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone className="h-4 w-4 shrink-0 text-blue-400" />
                                <span>+63 (088) 123-4567</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <MailIcon className="h-4 w-4 shrink-0 text-blue-400" />
                                <span>meedo@balingasag.gov.ph</span>
                            </li>
                            <li className="flex items-center gap-3 pt-1 text-xs text-slate-400">
                                <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                                <span>Mon - Fri: 8:00 AM - 5:00 PM</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Embedded Map Container */}
                <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 backdrop-blur-md">
                    <div className="mb-3 flex items-center justify-between">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-blue-400" />
                            Balingasag Public Market Location
                        </h5>
                        <span className="text-[11px] text-slate-500">Google Maps Interactive Preview</span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-slate-800 shadow-inner">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3943.4786400273474!2d124.77499002352508!3d8.740953843434408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32ffe1f426230139%3A0x555a5124ca6aa7aa!2sBalingasag%20Public%20Market%2C%20Balingasag%2C%209005%20Misamis%20Oriental!5e0!3m2!1sen!2sph!4v1769696688067!5m2!1sen!2sph"
                            className="h-52 w-full border-0"
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs sm:flex-row text-slate-500">
                    <p>
                        &copy; {new Date().getFullYear()} MEEDO Public Market System — Municipality of Balingasag. All Rights Reserved.
                    </p>

                    <div className="flex items-center gap-6">
                        <Link href="/policy" className="hover:text-slate-300 transition-colors">
                            Payment Policy
                        </Link>
                        <Link href="/policy#general" className="hover:text-slate-300 transition-colors">
                            Lease Terms
                        </Link>
                        <a href="#top" className="hover:text-blue-400 transition-colors">
                            Back to Top ↑
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
