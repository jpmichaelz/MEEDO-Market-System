import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheckIcon } from 'lucide-react';

export default function About() {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <section id="about" className="bg-white dark:bg-slate-950 py-10 sm:py-14 lg:py-16 border-b border-slate-100 dark:border-slate-800/80 transition-colors duration-300">
            <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
                <div className="grid gap-8 lg:gap-12 lg:grid-cols-2 lg:items-center">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={container}
                    >
                        <motion.span
                            variants={item}
                            className="inline-block px-3 py-0.5 text-xs font-bold tracking-widest text-blue-600 dark:text-blue-400 uppercase bg-blue-50 dark:bg-blue-950/50 border border-blue-200/60 dark:border-blue-900/40 rounded-full"
                        >
                            About Us
                        </motion.span>
                        <motion.h2
                            variants={item}
                            className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl"
                        >
                            Empowering Local Economies Through Innovation
                        </motion.h2>
                        <motion.p
                            variants={item}
                            className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                        >
                            The Municipal Economic Enterprise Development Office
                            (MEEDO) is dedicated to modernizing public market
                            operations. We bridge the gap between traditional
                            commerce and digital efficiency for every vendor in Balingasag.
                        </motion.p>

                        <motion.div variants={item} className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                            {[
                                'Transparent stall allocation process',
                                'Secure digital payment integration',
                                'Real-time market analytics',
                                'Dedicated vendor support services',
                            ].map((feature, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900/80 p-2.5 sm:p-3 text-xs sm:text-xs font-medium text-slate-700 dark:text-slate-300 shadow-2xs"
                                >
                                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                    </div>
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </motion.div>
                    </motion.div>

                    <div className="relative mt-4 sm:mt-0 pb-4 sm:pb-0">
                        <div className="aspect-[16/10] sm:aspect-[4/3] max-h-[360px] overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800 shadow-lg border border-slate-200/60 dark:border-slate-800">
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 text-slate-300">
                                <img
                                    src="/Images/Peoples Palace.jpg"
                                    alt="LGU People's Palace"
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>

                        {/* Floating Badge (Mobile overflow-safe) */}
                        <div className="absolute -bottom-2 sm:-bottom-4 left-3 right-3 sm:right-auto sm:-left-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 sm:p-4 shadow-lg backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                                    <ShieldCheckIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                                </div>
                                <div>
                                    <div className="text-[11px] sm:text-xs font-medium text-blue-600 dark:text-blue-400">
                                        Officially Recognized
                                    </div>
                                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                                        LGU Partner
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
