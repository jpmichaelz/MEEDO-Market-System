import InstallShortcutButton from '@/components/InstallShortcutButton';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Cursor, useTypewriter } from 'react-simple-typewriter';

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
                    src="/Images/herobanner-2.jpg"
                    alt="Marketplace"
                    className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/50 backdrop-blur-[1.5px]" />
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
                    <div className="mb-6 inline-flex items-center rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300 backdrop-blur-md shadow-inner">
                        <Sparkles className="mr-2 h-3.5 w-3.5 text-blue-400 animate-pulse" />
                        Now Accepting Vendor Applications
                    </div>
                    <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                        The Future of <br />
                        <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-yellow-400 bg-clip-text text-transparent sm:text-6xl lg:text-7xl">
                            {text}
                            <Cursor />
                        </span>
                    </h1>
                    <p className="mb-8 text-base leading-relaxed text-slate-300 sm:text-lg">
                        MEEDO streamlines stall rentals, payments, and
                        compliance for local vendors. Experience a transparent,
                        efficient, and digital marketplace ecosystem.
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                        <Link
                            href="/loi-wizard"
                            prefetch={['mount', 'hover']}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-md transition-colors hover:bg-blue-700"
                        >
                            <span>Apply for a Stall</span>
                            <ArrowRight className="h-5 w-5" />
                        </Link>
                        <InstallShortcutButton className="h-[48px] px-6 text-base font-medium border border-slate-700 bg-slate-800/80 text-white shadow-sm transition-colors hover:bg-slate-800 hover:border-slate-600 rounded-lg" />
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
