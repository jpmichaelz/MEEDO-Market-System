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
        <section id="about" className="bg-white py-14 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
                <div className="grid gap-10 lg:gap-16 lg:grid-cols-2 lg:items-center">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={container}
                    >
                        <motion.span
                            variants={item}
                            className="inline-block px-3.5 py-1 text-xs font-bold tracking-widest text-blue-600 uppercase bg-blue-50 border border-blue-200/60 rounded-full"
                        >
                            About Us
                        </motion.span>
                        <motion.h3
                            variants={item}
                            className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl"
                        >
                            Empowering Local Economies Through Innovation
                        </motion.h3>
                        <motion.p
                            variants={item}
                            className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600"
                        >
                            The Municipal Economic Enterprise Development Office
                            (MEEDO) is dedicated to modernizing public market
                            operations. We bridge the gap between traditional
                            commerce and digital efficiency for every vendor in Balingasag.
                        </motion.p>

                        <motion.div variants={item} className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                            {[
                                'Transparent stall allocation process',
                                'Secure digital payment integration',
                                'Real-time market analytics',
                                'Dedicated vendor support services',
                            ].map((feature, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 sm:p-3.5 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs"
                                >
                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                        <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </motion.div>
                    </motion.div>

                    <div className="relative mt-6 sm:mt-0 pb-6 sm:pb-0">
                        <div className="aspect-4/3 sm:aspect-square overflow-hidden rounded-2xl bg-slate-200 shadow-xl">
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 text-slate-300">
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
                        <div className="absolute -bottom-2 sm:-bottom-6 left-3 right-3 sm:right-auto sm:-left-6 rounded-xl sm:rounded-2xl border border-slate-100 bg-white/95 p-4 sm:p-6 shadow-xl backdrop-blur-md">
                            <div className="flex items-center gap-3.5 sm:gap-4">
                                <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                    <ShieldCheckIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                                </div>
                                <div>
                                    <div className="text-xs sm:text-sm font-medium text-blue-600">
                                        Officially Recognized
                                    </div>
                                    <div className="text-base sm:text-lg font-bold text-slate-900">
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
