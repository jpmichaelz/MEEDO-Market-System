import { motion } from 'framer-motion';
import { ClipboardCheckIcon, MapPinIcon, ShieldCheckIcon } from 'lucide-react';
import SpotlightCard from '../../components/SpotlightCard';

const services = [
    {
        title: 'Digital Applications',
        desc: 'Apply for stall rentals online and track your application status in real-time.',
        icon: ClipboardCheckIcon,
        colorClass:
            'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border-blue-200/60 dark:border-blue-800/50',
        glowColor: 'rgba(59, 130, 246, 0.15)',
    },
    {
        title: 'Interactive Mapping',
        desc: 'View available stalls and dimensions on our digital market map before applying.',
        icon: MapPinIcon,
        colorClass:
            'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border-purple-200/60 dark:border-purple-800/50',
        glowColor: 'rgba(168, 85, 247, 0.15)',
    },
    {
        title: 'Secure Compliance',
        desc: 'Manage contracts, permits, and payments with automated renewal alerts.',
        icon: ShieldCheckIcon,
        colorClass:
            'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/50',
        glowColor: 'rgba(16, 185, 129, 0.15)',
    },
];

export default function Services() {
    return (
        <section
            id="services"
            className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-10 sm:py-14 lg:py-16 transition-colors duration-300"
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="mx-auto mb-6 sm:mb-8 max-w-2xl text-center">
                    <span className="inline-block px-3 py-0.5 mb-2 text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/50 border border-blue-200/50 dark:border-blue-900/40 rounded-full shadow-2xs">
                        Our Services
                    </span>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                        Everything You Need to{' '}
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                            Run Your Stall
                        </span>
                    </h2>
                </div>

                <div className="grid gap-3.5 sm:gap-5 md:grid-cols-3">
                    {services.map((service, i) => (
                        <SpotlightCard
                            key={i}
                            className="group relative rounded-xl sm:rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 backdrop-blur-xl p-4 sm:p-6 shadow-2xs hover:shadow-lg dark:shadow-none dark:hover:shadow-md dark:hover:shadow-blue-950/30 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/60 dark:hover:border-blue-500/50"
                            spotlightColor={service.glowColor}
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.08 }}
                                className="h-full flex flex-col justify-between"
                            >
                                <div>
                                    <div
                                        className={`mb-3 sm:mb-4 inline-flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl border shadow-inner group-hover:scale-105 transition-transform duration-300 ${service.colorClass}`}
                                    >
                                        <service.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                                    </div>

                                    <h3 className="mb-1.5 sm:mb-2 text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                        {service.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                        {service.desc}
                                    </p>
                                </div>
                            </motion.div>
                        </SpotlightCard>
                    ))}
                </div>
            </div>
        </section>
    );
}
