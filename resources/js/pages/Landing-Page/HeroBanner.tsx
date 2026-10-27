import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Pause, Play, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Cursor, useTypewriter } from 'react-simple-typewriter';
import InstallShortcutButton from '@/components/InstallShortcutButton';

export default function HeroBanner() {
    const prefersReducedMotion = useReducedMotion();
    const [isPaused, setIsPaused] = useState(false);
    const isAnimationPaused = Boolean(prefersReducedMotion || isPaused);

    const [typewriterText] = useTypewriter({
        words: ['Public Market', 'Bus Terminal', 'Public Gym'],
        loop: true,
        deleteSpeed: 50,
        typeSpeed: 70,
        delaySpeed: 1500,
    });

    const displayText = isAnimationPaused ? 'Public Market' : typewriterText;

    return (
        <section className="relative overflow-hidden pt-20 pb-12 sm:pt-28 sm:pb-16 lg:pt-32 lg:pb-20">
            <div className="absolute inset-0 z-0">
                <img
                    src="/Images/herobanner-2.jpg"
                    alt="Marketplace"
                    className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-slate-900/65 backdrop-blur-[1.5px]" />
            </div>

            {/* Modern gradient border bottom with shadow */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent">
                <div
                    className={`h-1 bg-gradient-to-r from-blue-400 via-yellow-400 to-blue-400 shadow-lg shadow-blue-400/50 blur-sm ${
                        isAnimationPaused ? 'opacity-50' : 'animate-pulse'
                    }`}
                />
            </div>

            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
                <motion.div
                    initial={isAnimationPaused ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: isAnimationPaused ? 0 : 0.7 }}
                    className="max-w-2xl"
                >
                    {/* Badge and Pause Control Toolbar */}
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <div className="inline-flex items-center rounded-full border border-blue-400/30 bg-blue-500/15 px-3.5 py-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-blue-300 backdrop-blur-md shadow-inner">
                            <Sparkles
                                className={`mr-2 h-3.5 w-3.5 text-blue-400 shrink-0 ${
                                    isAnimationPaused ? '' : 'animate-pulse'
                                }`}
                            />
                            <span>Now Accepting Vendor Applications</span>
                        </div>

                        {/* WCAG 2.2.2 Pause / Play Animation Control */}
                        <button
                            type="button"
                            onClick={() => setIsPaused((prev) => !prev)}
                            aria-label={
                                isPaused
                                    ? 'Resume hero animations'
                                    : 'Pause hero animations'
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/20 bg-slate-900/80 hover:bg-slate-800 text-white text-[11px] font-semibold backdrop-blur-md transition-colors cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-blue-400"
                        >
                            {isPaused ? (
                                <>
                                    <Play className="h-3 w-3 text-emerald-400" />
                                    <span>Play Animations</span>
                                </>
                            ) : (
                                <>
                                    <Pause className="h-3 w-3 text-amber-300" />
                                    <span>Pause Animations</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Headline */}
                    <h1 className="mb-3 sm:mb-4 text-3xl min-[420px]:text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-5xl">
                        The Future of <br />
                        <span className="inline-block min-h-[1.25em] bg-gradient-to-r from-blue-400 via-indigo-300 to-yellow-400 bg-clip-text text-transparent sm:text-5xl lg:text-6xl">
                            {displayText}
                            {!isAnimationPaused && (
                                <Cursor cursorStyle="|" cursorColor="#60a5fa" />
                            )}
                        </span>
                    </h1>

                    {/* Subtitle */}
                    <p className="mb-6 sm:mb-7 text-sm sm:text-base leading-relaxed text-slate-300 max-w-xl">
                        MEEDO streamlines stall rentals, payments, and compliance
                        for local vendors. Experience a transparent, efficient,
                        and digital marketplace ecosystem in Balingasag.
                    </p>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <Link
                            href="/loi-wizard"
                            prefetch={['mount', 'hover']}
                            className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm sm:text-base font-semibold text-white shadow-md transition-all hover:bg-blue-700 active:scale-[0.99]"
                        >
                            <span>Generate LOI to Apply</span>
                            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                        </Link>
                        <InstallShortcutButton className="h-11 sm:h-12 w-full sm:w-auto justify-center rounded-xl border border-slate-700 bg-slate-800/80 px-6 text-sm sm:text-base font-medium text-white shadow-sm transition-colors hover:border-slate-600 hover:bg-slate-800" />
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
