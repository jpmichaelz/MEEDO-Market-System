import { motion } from 'framer-motion';
import { Globe, Lightbulb, Rocket } from 'lucide-react';

export default function Vision() {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2,
            },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    return (
        <section id="vision" className="bg-slate-50 py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
                    {/* Left Content */}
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
                            Our Vision
                        </motion.h2>
                        <motion.h3
                            variants={item}
                            className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                        >
                            A Future-Ready Marketplace for Everyone
                        </motion.h3>
                        <motion.p
                            variants={item}
                            className="mt-4 text-lg text-slate-600"
                        >
                            We envision a public market ecosystem that sets the
                            standard for efficiency, cleanliness, and economic
                            vitality—powered by technology and driven by
                            community values.
                        </motion.p>

                        <motion.div
                            variants={item}
                            className="mt-8 grid gap-6 sm:grid-cols-2"
                        >
                            {[
                                {
                                    icon: Globe,
                                    text: 'Regional Leader in Market Innovation',
                                },
                                {
                                    icon: Lightbulb,
                                    text: 'Smart & Sustainable Operations',
                                },
                            ].map((point, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-start gap-3"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                        <point.icon className="h-5 w-5" />
                                    </div>
                                    <span className="font-medium text-slate-700">
                                        {point.text}
                                    </span>
                                </div>
                            ))}
                        </motion.div>
                    </motion.div>

                    {/* Right Visual */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="relative lg:ml-auto"
                    >
                        <div className="relative overflow-hidden rounded-2xl bg-blue-600 p-8 shadow-2xl lg:p-12">
                            <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-blue-500 opacity-50 blur-3xl"></div>
                            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-64 w-64 rounded-full bg-indigo-600 opacity-50 blur-3xl"></div>

                            <Rocket className="relative mb-6 h-12 w-12 text-white" />
                            <h3 className="relative text-2xl font-bold text-white">
                                2030 Goals
                            </h3>
                            <ul className="relative mt-6 space-y-4 text-blue-100">
                                <li className="flex items-center gap-3">
                                    <span className="flex h-2 w-2 rounded-full bg-blue-300"></span>
                                    100% Cashless Payment Adoption
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="flex h-2 w-2 rounded-full bg-blue-300"></span>
                                    Zero-Waste Management Systems
                                </li>
                                <li className="flex items-center gap-3">
                                    <span className="flex h-2 w-2 rounded-full bg-blue-300"></span>
                                    Fully Digital Vendor Licensing
                                </li>
                            </ul>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
