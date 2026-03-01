import { motion } from 'framer-motion';
import { ClipboardCheckIcon, MapPinIcon, ShieldCheckIcon } from 'lucide-react';
import SpotlightCard from '../../components/SpotlightCard';

const services = [
    {
        title: 'Digital Applications',
        desc: 'Apply for stall rentals online and track your status in real-time.',
        icon: ClipboardCheckIcon,
        color: 'bg-blue-50 text-blue-600',
    },
    {
        title: 'Interactive Mapping',
        desc: 'View available stalls and dimensions on our digital market map.',
        icon: MapPinIcon,
        color: 'bg-purple-50 text-purple-600',
    },
    {
        title: 'Secure Compliance',
        desc: 'Manage contracts, permits, and payments with automated renewal alerts.',
        icon: ShieldCheckIcon,
        color: 'bg-amber-50 text-amber-600',
    },
];

export default function Services() {
    return (
        <section id="services" className="bg-slate-50 py-16">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <h2 className="text-sm font-bold tracking-widest text-blue-600 uppercase">
                        Our Services
                    </h2>
                    <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                        Everything You Need to{' '}
                        <span className="text-blue-600">Run Your Stall</span>
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {services.map((service, i) => (
                        <SpotlightCard
                            key={i}
                            /* Explicitly setting bg-white and removing any dark shadows */
                            className="group relative rounded-3xl border border-slate-200 bg-white p-8 transition-all duration-300"
                            /* Use a blue spotlight that's visible on a light background */
                            spotlightColor="rgba(59, 130, 246, 0.5)"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                /* Keep this transparent so only the white SpotlightCard background shows */
                                className="bg-transparent"
                            >
                                <div
                                    className={`mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600`}
                                >
                                    <service.icon className="h-6 w-6" />
                                </div>

                                <h3 className="mb-2 text-xl font-bold text-slate-900">
                                    {service.title}
                                </h3>
                                <p className="text-[15px] leading-relaxed text-slate-500">
                                    {service.desc}
                                </p>
                            </motion.div>
                        </SpotlightCard>
                    ))}
                </div>
            </div>
        </section>
    );
}
