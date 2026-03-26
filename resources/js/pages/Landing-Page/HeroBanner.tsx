import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Cursor, useTypewriter } from 'react-simple-typewriter';
import { Button } from '@/components/ui/button';
import { login } from '@/routes';

export default function HeroBanner() {
    const [text] = useTypewriter({
        words: ['Public Market', 'Bus Terminal', 'Public Gym'],
        loop: true,
        deleteSpeed: 50,
        typeSpeed: 70,
        delaySpeed: 1500,
    });

    return (
        <section className="relative overflow-hidden pt-32 pb-20 lg:pt-48 lg:pb-32">
            <div className="absolute inset-0 z-0">
                <img
                    src="/Images/herobanner-2.png"
                    alt="Marketplace"
                    className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/95 via-slate-900/80 to-slate-900/40" />
            </div>

            {/* Modern gradient border bottom with shadow */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent">
                <div className="h-1 bg-gradient-to-r from-blue-400 via-yellow-400 to-blue-400 animate-pulse shadow-lg shadow-blue-400/50 blur-sm"></div>
            </div>

            <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-2xl"
                >
                    <div className="mb-6 inline-flex items-center rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1 text-sm font-medium text-blue-300 backdrop-blur-sm">
                        <span className="mr-2 flex h-2 w-2 rounded-full bg-blue-400"></span>
                        Now accepting new vendor applications
                    </div>
                    <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-6xl">
                        The Future of <br />
                        <span className="bg-gradient-to-r from-blue-400 to-yellow-400 bg-clip-text text-transparent sm:text-6xl lg:text-7xl">
                            {text}
                            <Cursor />
                        </span>
                    </h1>
                    <p className="mb-8 text-base leading-relaxed text-slate-300 sm:text-lg">
                        MEEDO streamlines stall rentals, payments, and
                        compliance for local vendors. Experience a transparent,
                        efficient, and digital marketplace ecosystem.
                    </p>
                    <div className="flex flex-col gap-4 sm:flex-row">
                        <Link href={login().url}>
                            <Button className="h-12 cursor-pointer rounded-full bg-blue-900 px-8 text-base font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-blue-800">
                                Apply for a Stall
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </Link>
                        <Link href="/stalls">
                            <Button
                                variant="outline"
                                className="h-12 rounded-full border-white/20 bg-white/5 px-8 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:border-white/40 hover:bg-white/10"
                            >
                                View Map
                            </Button>
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
