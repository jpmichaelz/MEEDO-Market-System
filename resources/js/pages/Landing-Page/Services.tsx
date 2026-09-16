import { motion } from 'framer-motion';
import { ClipboardCheckIcon, MapPinIcon, ShieldCheckIcon } from 'lucide-react';
import SpotlightCard from '../../components/SpotlightCard';

const services = [
    {
        title: 'Digital Applications',
        desc: 'Apply for stall rentals online and track your application status in real-time.',
        icon: ClipboardCheckIcon,
        color: 'bg-blue-50 text-blue-600',
    },
    {
        title: 'Interactive Mapping',
        desc: 'View available stalls and dimensions on our digital market map before applying.',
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
        <section id="services" className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 py-12 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="mx-auto mb-10 sm:mb-16 max-w-2xl text-center">
                    <span className="inline-block px-3.5 py-1 mb-2.5 text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/60 border border-blue-200/50 dark:border-blue-800/50 rounded-full shadow-2xs">
                        Our Services
                    </span>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                        Everything You Need to{' '}
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Run Your Stall
                        </span>
                    </h2>
                </div>

                <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
                    {services.map((service, i) => (
                        <SpotlightCard
                            key={i}
                            className="group relative rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/90 backdrop-blur-xl p-5 sm:p-8 shadow-2xs transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-blue-500/40"
                            spotlightColor="rgba(59, 130, 246, 0.25)"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-transparent"
                            >
                                <div
                                    className="mb-4 sm:mb-6 inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50 shadow-inner group-hover:scale-105 transition-transform duration-300"
                                >
                                    <service.icon className="h-6 w-6 sm:h-7 sm:w-7" />
                                </div>

                                <h3 className="mb-2 sm:mb-3 text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                                    {service.title}
                                </h3>
                                <p className="text-xs sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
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
