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
        <section id="about" className="bg-white py-24">
            <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={container}
                    >
                        <motion.h2
                            variants={item}
                            className="text-base font-semibold tracking-wide text-blue-600 uppercase"
                        >
                            About Us
                        </motion.h2>
                        <motion.h3
                            variants={item}
                            className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl"
                        >
                            Empowering Local Economies Through Innovation
                        </motion.h3>
                        <motion.p
                            variants={item}
                            className="mt-6 text-base leading-relaxed text-slate-600"
                        >
                            The Municipal Economic Enterprise Development Office
                            (MEEDO) is dedicated to modernizing public market
                            operations. We bridge the gap between traditional
                            commerce and digital efficiency.
                        </motion.p>

                        <motion.div variants={item} className="mt-8 space-y-4">
                            {[
                                'Transparent stall allocation process',
                                'Secure digital payment integration',
                                'Real-time market analytics',
                                'Dedicated vendor support services',
                            ].map((feature, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-3"
                                >
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-green-600">
                                        <CheckCircle2 className="h-4 w-4" />
                                    </div>
                                    <span className="text-slate-700">
                                        {feature}
                                    </span>
                                </div>
                            ))}
                        </motion.div>
                    </motion.div>

                    <div className="relative">
                        <div className="aspect-square overflow-hidden rounded-2xl bg-slate-200 shadow-xl">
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
                        {/* Floating Card */}
                        <div className="absolute -bottom-6 -left-6 rounded-xl bg-white p-6 shadow-2xl">
                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
                                    <ShieldCheckIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-blue-500">
                                        Officially Recognized
                                    </div>
                                    <div className="text-lg font-bold text-blue-900">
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
