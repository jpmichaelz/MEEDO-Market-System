import { Head, Link } from '@inertiajs/react';
import type { Variants } from 'framer-motion';
import { motion } from 'framer-motion';
import {
    AlertTriangle,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileWarning,
    Gavel,
    HelpCircle,
    Info,
    Scale,
    Shield,
    ShieldX,
    Sparkles,
} from 'lucide-react';

import Footer from './Footer';
import Header from './Header';

const policies = [
    {
        num: '01',
        step: '1st Late Payment',
        label: 'Warning',
        badge: '1st Missed Payment',
        icon: AlertTriangle,
        theme: {
            border: 'border-amber-200 hover:border-amber-400',
            bg: 'bg-gradient-to-b from-amber-50/30 via-white to-white',
            badgeBg: 'bg-amber-100/80 text-amber-800 border-amber-200',
            iconBox:
                'bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-md shadow-amber-500/25',
            accentText: 'text-amber-600',
            bulletIcon: 'text-amber-600 bg-amber-100/70',
            gradientBar: 'from-amber-400 to-amber-500',
            statusTag: '5 Days Grace Period',
            statusTagBg: 'bg-amber-50 text-amber-700 border-amber-200',
            hoverGlow: 'hover:shadow-amber-500/15',
        },
        title: 'First Warning Notice',
        description:
            'If you miss a payment due date for the first time, you will receive a Warning Notice. You are given 5 extra days (grace period) to pay your rent.',
        consequences: [
            'Warning message sent to your account',
            '5 extra days given to settle your payment',
            'No extra penalties if paid within the 5-day window',
        ],
    },
    {
        num: '02',
        step: '2nd Late Payment',
        label: 'Violation',
        badge: '2nd Missed Payment',
        icon: FileWarning,
        theme: {
            border: 'border-orange-200 hover:border-orange-400',
            bg: 'bg-gradient-to-b from-orange-50/30 via-white to-white',
            badgeBg: 'bg-orange-100/80 text-orange-800 border-orange-200',
            iconBox:
                'bg-gradient-to-br from-orange-400 to-orange-500 text-white shadow-md shadow-orange-500/25',
            accentText: 'text-orange-600',
            bulletIcon: 'text-orange-600 bg-orange-100/70',
            gradientBar: 'from-orange-400 to-orange-500',
            statusTag: 'Office Meeting Needed',
            statusTagBg: 'bg-orange-50 text-orange-700 border-orange-200',
            hoverGlow: 'hover:shadow-orange-500/15',
        },
        title: 'Second Warning & Review',
        description:
            'Missing a second payment in a row will count as a formal Violation. You must visit the MEEDO Office to discuss a payment arrangement.',
        consequences: [
            'Official violation recorded on your account',
            'Must meet with the Market Supervisor in person',
            'Must agree on a payment schedule to clear your balance',
            'New online requests will be paused until paid',
        ],
    },
    {
        num: '03',
        step: '3rd Late Payment',
        label: 'Kick Policy',
        badge: '3rd Missed Payment (Final)',
        icon: ShieldX,
        theme: {
            border: 'border-red-200 hover:border-red-400',
            bg: 'bg-gradient-to-b from-red-50/30 via-white to-white',
            badgeBg: 'bg-red-100/80 text-red-800 border-red-200',
            iconBox:
                'bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-md shadow-red-500/30',
            accentText: 'text-red-600',
            bulletIcon: 'text-red-600 bg-red-100/70',
            gradientBar: 'from-red-500 to-rose-600',
            statusTag: 'Stall Cancelled',
            statusTagBg: 'bg-red-50 text-red-700 border-red-200',
            hoverGlow: 'hover:shadow-red-500/20',
        },
        title: 'Cancellation & Removal (Kick Policy)',
        description:
            'Missing a third payment triggers the Kick Policy. Your stall rental contract is cancelled immediately, and the stall is opened for other vendors.',
        consequences: [
            'Your stall rental contract is cancelled',
            'You must give up the stall location',
            'The stall is opened for new vendor applications',
            'You may lose eligibility to apply for future stalls',
        ],
    },
];

const generalRules = [
    {
        title: 'Pay On Time',
        desc: 'Please pay your monthly stall rent on or before the due date listed on your bill.',
        icon: Clock,
        color: 'text-blue-600 bg-blue-50 border-blue-200',
    },
    {
        title: 'Keep Stall Clean',
        desc: 'Always keep your market stall clean, organized, and safe for all buyers.',
        icon: Shield,
        color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    },
    {
        title: 'No Subleasing',
        desc: 'You cannot rent out or transfer your stall to another person.',
        icon: Scale,
        color: 'text-purple-600 bg-purple-50 border-purple-200',
    },
    {
        title: 'Ask Help Early',
        desc: 'If you have trouble paying, talk to the MEEDO Office before your 2nd late warning.',
        icon: Gavel,
        color: 'text-amber-600 bg-amber-50 border-amber-200',
    },
];

const cardContainerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.15 },
    },
};

const cardItemVariants: Variants = {
    hidden: { opacity: 0, y: 25 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.45, ease: 'easeOut' },
    },
};

export default function PolicyPage() {
    return (
        <div className="flex min-h-screen flex-col justify-between bg-slate-50/70 font-sans text-slate-800 selection:bg-blue-100 selection:text-blue-900">
            <Head title="Market Policies - MEEDO Public Market" />

            {/* Skip Link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-white text-xs font-semibold"
            >
                Skip to main content
            </a>

            {/* Header */}
            <Header />

            {/* Main Content */}
            <main id="main-content" tabIndex={-1} className="flex-1 pt-16 md:pt-20 focus:outline-hidden">
                {/* Hero Header */}
                <section className="border-b border-slate-200/80 bg-white py-10 sm:py-14">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        {/* Breadcrumbs */}
                        <nav className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500">
                            <Link
                                href="/"
                                className="hover:text-blue-600 transition-colors"
                            >
                                Home
                            </Link>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                            <span className="text-slate-900 font-semibold">
                                Market Policies
                            </span>
                        </nav>

                        <div className="mt-4 flex flex-col items-center text-center">
                            <div className="max-w-2xl flex flex-col items-center">
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.3 }}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 shadow-xs"
                                >
                                    <BookOpen className="h-3.5 w-3.5" />
                                    <span>Vendor Guidelines</span>
                                </motion.div>

                                <motion.h1
                                    initial={{ y: 10, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.1, duration: 0.4 }}
                                    className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
                                >
                                    Stall Payment Rules &{' '}
                                    <span className="bg-gradient-to-r from-blue-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                                        Kick Policy
                                    </span>
                                </motion.h1>

                                <motion.p
                                    initial={{ y: 10, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2, duration: 0.4 }}
                                    className="mt-2 text-sm leading-relaxed text-slate-600"
                                >
                                    Easy-to-understand 3-step rules for all
                                    vendor stall payments in Balingasag Public
                                    Market.
                                </motion.p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3-Strike Escalation Timeline & Animated Scale-Up Cards */}
                <section className="py-12 sm:py-16">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        {/* Progressive Step Connector Line (Desktop) */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="hidden items-center justify-center gap-3 lg:flex mb-10"
                        >
                            <div className="flex items-center gap-3 rounded-full border border-slate-200/90 bg-white px-6 py-2.5 text-xs shadow-sm backdrop-blur-md">
                                <div className="flex items-center gap-2">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-[11px] font-bold text-amber-700">
                                        1
                                    </span>
                                    <span className="font-semibold text-slate-700">
                                        1st Late (Warning)
                                    </span>
                                </div>
                                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                                <div className="flex items-center gap-2">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-100 text-[11px] font-bold text-orange-700">
                                        2
                                    </span>
                                    <span className="font-semibold text-slate-700">
                                        2nd Late (Violation)
                                    </span>
                                </div>
                                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                                <div className="flex items-center gap-2">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-[11px] font-bold text-red-700">
                                        3
                                    </span>
                                    <span className="font-bold text-red-600">
                                        3rd Late (Kick Policy)
                                    </span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Accessible Section Heading */}
                        <h2 className="sr-only">
                            Late Payment Consequences and Escalation
                        </h2>

                        {/* Interactive Cards Grid with Spring Scale-Up & Glow */}
                        <motion.div
                            variants={cardContainerVariants}
                            initial="hidden"
                            animate="show"
                            className="grid gap-6 md:grid-cols-3"
                        >
                            {policies.map((policy) => {
                                const Icon = policy.icon;

                                return (
                                    <motion.div
                                        key={policy.num}
                                        variants={cardItemVariants}
                                        whileHover={{
                                            scale: 1.04,
                                            y: -8,
                                            transition: {
                                                type: 'spring',
                                                stiffness: 350,
                                                damping: 22,
                                            },
                                        }}
                                        className={`group relative flex flex-col justify-between rounded-3xl border ${policy.theme.border} ${policy.theme.bg} p-6 shadow-sm transition-shadow duration-300 ${policy.theme.hoverGlow} hover:shadow-xl cursor-pointer`}
                                    >
                                        {/* Top Accent Gradient Bar */}
                                        <div
                                            className={`absolute left-8 right-8 top-0 h-1.5 rounded-b-full bg-gradient-to-r ${policy.theme.gradientBar}`}
                                        />

                                        <div>
                                            {/* Header Badge */}
                                            <div className="flex items-center justify-between gap-2 pt-1">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[11px] font-bold tracking-wide ${policy.theme.badgeBg}`}
                                                >
                                                    {policy.badge}
                                                </span>
                                                <span
                                                    className={`rounded-md border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${policy.theme.statusTagBg}`}
                                                >
                                                    {policy.theme.statusTag}
                                                </span>
                                            </div>

                                            {/* Icon & Title with Micro-animation on Hover */}
                                            <div className="mt-5 flex items-center gap-3.5">
                                                <div
                                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${policy.theme.iconBox}`}
                                                >
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <p
                                                        className={`text-[11px] font-extrabold uppercase tracking-wider ${policy.theme.accentText}`}
                                                    >
                                                        {policy.label}
                                                    </p>
                                                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                                        {policy.title}
                                                    </h3>
                                                </div>
                                            </div>

                                            {/* Description */}
                                            <p className="mt-3.5 text-xs leading-relaxed text-slate-600">
                                                {policy.description}
                                            </p>

                                            {/* Consequences List Box */}
                                            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50/90 p-4 transition-colors group-hover:bg-slate-50">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1">
                                                    <Sparkles className="h-3 w-3 text-slate-400" />
                                                    What Happens:
                                                </p>
                                                <ul className="space-y-2">
                                                    {policy.consequences.map(
                                                        (item, cIdx) => (
                                                            <li
                                                                key={cIdx}
                                                                className="flex items-start gap-2 text-xs text-slate-700 font-medium"
                                                            >
                                                                <div
                                                                    className={`mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${policy.theme.bulletIcon}`}
                                                                >
                                                                    <CheckCircle2 className="h-2.5 w-2.5" />
                                                                </div>
                                                                <span>
                                                                    {item}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            </div>
                                        </div>

                                        {/* Card Footer Indicator */}
                                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-500">
                                            <span>
                                                Offense Step {policy.num}
                                            </span>
                                            <span
                                                className={`flex items-center gap-1 font-bold ${policy.theme.accentText} group-hover:translate-x-1 transition-transform`}
                                            >
                                                Read Rule{' '}
                                                <ArrowRight className="h-3 w-3" />
                                            </span>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    </div>
                </section>

                {/* Additional Guidelines with Smooth Hover Scale */}
                <section id="general" className="scroll-mt-20 border-t border-slate-200/80 bg-white py-12">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8 text-center">
                            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-600">
                                Reminders
                            </h2>
                            <p className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
                                Simple Vendor Rules
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {generalRules.map((rule, idx) => {
                                const Icon = rule.icon;
                                return (
                                    <motion.div
                                        key={idx}
                                        whileHover={{
                                            scale: 1.05,
                                            y: -4,
                                            transition: {
                                                type: 'spring',
                                                stiffness: 400,
                                                damping: 25,
                                            },
                                        }}
                                        className="group rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 transition-all hover:bg-white hover:shadow-lg hover:border-blue-200 text-center flex flex-col items-center cursor-pointer"
                                    >
                                        <div
                                            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${rule.color} mb-3 transition-transform group-hover:scale-110`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                                            {rule.title}
                                        </h3>
                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                            {rule.desc}
                                        </p>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Assistance Note */}
                <section id="appeals" className="scroll-mt-20 bg-slate-50/80 pb-16 pt-6">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <motion.div
                            whileHover={{ scale: 1.01 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                            className="rounded-3xl border border-blue-200/90 bg-gradient-to-r from-blue-50/90 via-white to-sky-50/80 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                        >
                            <div className="flex items-start gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                                    <Info className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-slate-900">
                                        Need Help with Your Payments?
                                    </h2>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 max-w-2xl">
                                        If you know you will be late paying your
                                        rent, visit the MEEDO Revenue Office
                                        early so we can help you make a payment
                                        plan before getting a warning.
                                    </p>
                                </div>
                            </div>
                            <a
                                href="/#contact"
                                className="inline-flex items-center gap-2 shrink-0 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 hover:shadow-lg transition-all hover:scale-105 active:scale-95"
                            >
                                <HelpCircle className="h-4 w-4" />
                                Contact Office
                            </a>
                        </motion.div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}
