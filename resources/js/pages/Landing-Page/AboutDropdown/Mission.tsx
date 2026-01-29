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
        <>
            <Header />
            <section
                id="mission"
                className="mt-16 origin-top scale-[0.9] bg-white py-24"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={container}
                        className="text-center"
                    >
                        <motion.h2
                            variants={item}
                            className="text-base font-semibold tracking-wide text-blue-600 uppercase"
                        >
                            Our Mission
                        </motion.h2>
                        <motion.p
                            variants={item}
                            className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                        >
                            Driving Economic Progress & Community Wellness
                        </motion.p>
                        <motion.p
                            variants={item}
                            className="mx-auto mt-4 max-w-2xl text-lg text-slate-600"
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
                                color: 'bg-blue-100 text-blue-600',
                            },
                            {
                                title: 'Modernize Operations',
                                description:
                                    'Streamlining market management with efficient, data-driven digital solutions.',
                                icon: TrendingUp,
                                color: 'bg-green-100 text-green-600',
                            },
                            {
                                title: 'Serve the Community',
                                description:
                                    'Ensuring a clean, safe, and accessible marketplace for all citizens.',
                                icon: Target,
                                color: 'bg-purple-100 text-purple-600',
                            },
                        ].map((card, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.2 }}
                                className="relative rounded-2xl border border-slate-100 bg-slate-50 p-8 transition-shadow hover:shadow-lg"
                            >
                                <div
                                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
                                >
                                    <card.icon className="h-6 w-6" />
                                </div>
                                <h3 className="mb-2 text-xl font-bold text-slate-900">
                                    {card.title}
                                </h3>
                                <p className="text-slate-600">
                                    {card.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
            <Footer />
        </>
    );
}
