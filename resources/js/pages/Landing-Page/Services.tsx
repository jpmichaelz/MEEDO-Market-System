import { motion } from 'framer-motion';
import { ClipboardCheckIcon, MapPinIcon, ShieldCheckIcon } from 'lucide-react';

export default function Services() {
    return (
        <section id="services" className="bg-white py-24">
            <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                <div className="mx-auto mb-16 max-w-3xl text-center">
                    <h2 className="text-base font-semibold tracking-wide text-blue-600 uppercase">
                        Our Services
                    </h2>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Everything You Need to Run Your Stall
                    </p>
                    <p className="mt-4 text-base text-slate-600">
                        From application to daily operations, MEEDO provides a
                        comprehensive suite of tools for market vendors.
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {[
                        {
                            title: 'Digital Applications',
                            desc: 'Apply for stall rentals online. Track your application status in real-time without visiting the office.',
                            icon: ClipboardCheckIcon,
                            color: 'bg-blue-50 text-blue-600',
                        },
                        {
                            title: 'Interactive Mapping',
                            desc: 'View available stalls, check dimensions, and choose your preferred location using our digital market map.',
                            icon: MapPinIcon,
                            color: 'bg-purple-50 text-purple-600',
                        },
                        {
                            title: 'Secure Compliance',
                            desc: 'Manage contracts, permits, and payments securely. Get notified about renewals and deadlines.',
                            icon: ShieldCheckIcon,
                            color: 'bg-yellow-50 text-yellow-600',
                        },
                    ].map((service, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5 }}
                            className="group relative rounded-2xl border border-slate-100 bg-white p-8 shadow-sm transition-all hover:shadow-md"
                        >
                            <div
                                className={`mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl ${service.color}`}
                            >
                                <service.icon className="h-7 w-7" />
                            </div>
                            <h3 className="mb-3 text-xl font-bold text-slate-900">
                                {service.title}
                            </h3>
                            <p className="leading-relaxed text-slate-600">
                                {service.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
