import { motion } from 'framer-motion';
import { Target, TrendingUp, Users } from 'lucide-react';
import Footer from '../../../pages/Landing-Page/Footer';
import Header from '../../../pages/Landing-Page/Header';

export default function Mission() {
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
        <div className="flex min-h-screen flex-col justify-between bg-white dark:bg-slate-950">
            {/* Skip Link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-white text-xs font-semibold"
            >
                Skip to main content
            </a>

            <Header />

            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-hidden">
                <section
                    id="mission"
                    className="mt-16 origin-top scale-[0.9] py-24 transition-colors duration-300"
                >
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <motion.div
                            initial="hidden"
                            whileInView="show"
                            viewport={{ once: true }}
                            variants={container}
                            className="text-center"
                        >
                            <motion.span
                                variants={item}
                                className="inline-block text-base font-semibold tracking-wide text-blue-600 dark:text-blue-400 uppercase"
                            >
                                Our Mission
                            </motion.span>
                            <motion.h1
                                variants={item}
                                className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl"
                            >
                                Driving Economic Progress & Community Wellness
                            </motion.h1>
                            <motion.p
                                variants={item}
                                className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300"
                            >
                                We are dedicated to transforming public market
                                operations through digital innovation, ensuring a
                                fair, organized, and thriving environment for
                                everyone.
                            </motion.p>
                        </motion.div>

                        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                            {[
                                {
                                    title: 'Empower Vendors',
                                    description:
                                        'Providing tools and transparent processes to help local businesses thrive and grow.',
                                    icon: Users,
                                    color: 'bg-blue-100 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/50',
                                },
                                {
                                    title: 'Modernize Operations',
                                    description:
                                        'Streamlining market management with efficient, data-driven digital solutions.',
                                    icon: TrendingUp,
                                    color: 'bg-green-100 dark:bg-emerald-950/70 text-green-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/50',
                                },
                                {
                                    title: 'Serve the Community',
                                    description:
                                        'Ensuring a clean, safe, and accessible marketplace for all citizens.',
                                    icon: Target,
                                    color: 'bg-purple-100 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 border border-purple-200/50 dark:border-purple-900/50',
                                },
                            ].map((card, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.2 }}
                                    className="relative rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/80 p-8 transition-shadow hover:shadow-lg hover:border-blue-500/30"
                                >
                                    <div
                                        className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                                    >
                                        <card.icon className="h-6 w-6" />
                                    </div>
                                    <h2 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100">
                                        {card.title}
                                    </h2>
                                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {card.description}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
