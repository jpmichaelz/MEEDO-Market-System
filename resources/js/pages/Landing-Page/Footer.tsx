import { home, login } from '@/routes';
import { Link } from '@inertiajs/react';
import { MailIcon, MapPin, Phone } from 'lucide-react';
import SystemLogo from './SystemLogo';

export default function Footer() {
    return (
        <footer className="bg-slate-900 pt-16 pb-8 text-slate-400">
            <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                <div className="mb-12 grid gap-12 md:grid-cols-4">
                    <div className="col-span-1 md:col-span-2 flex flex-col items-start">
                        {/* items-start ensures everything stays left-aligned together */}
                        <div className="mb-4">
                            <SystemLogo /> {/* Adjust width as needed */}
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
                                    href={`${home().url}#about`}
                                    className="hover:text-blue-400"
                                >
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href={`${home().url}#services`}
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
                                    href={login().url}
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
                <div className="max-h-md mt-6">
                    <h4 className="mb-3 text-sm font-semibold tracking-wider text-white uppercase">
                        Map Location
                    </h4>

                    <div className="overflow-hidden rounded-lg border border-slate-800">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3943.4786400273474!2d124.77499002352508!3d8.740953843434408!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32ffe1f426230139%3A0x555a5124ca6aa7aa!2sBalingasag%20Public%20Market%2C%20Balingasag%2C%209005%20Misamis%20Oriental!5e0!3m2!1sen!2sph!4v1769696688067!5m2!1sen!2sph"
                            className="h-64 w-full"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>
                <div className="mt-6 border-t border-slate-800 pt-8 text-center text-xs">
                    <p>
                        &copy; {new Date().getFullYear()} MEEDO Public Market
                        System. All Rights Reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
