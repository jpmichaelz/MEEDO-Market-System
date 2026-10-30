import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { login, register } from '@/routes';

export default function CallToAction() {
    return (
        <section className="border-t border-slate-200/90 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/50 py-12 sm:py-16 text-slate-900 dark:text-slate-100 transition-colors duration-300">
            <div className="mx-auto max-w-4xl px-4 text-center sm:px-8 lg:px-12">
                <span className="inline-block rounded-full bg-blue-100/90 dark:bg-blue-950/60 border border-blue-300/80 dark:border-blue-800/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 shadow-xs">
                    Public Market Administration
                </span>
                <h2 className="mt-3.5 text-2xl min-[420px]:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Ready to Start Your Business Journey?
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-xl mx-auto font-normal">
                    Join hundreds of registered vendors in our modernized public
                    market system. Apply online, secure your stall, and manage your lease with ease.
                </p>

                {/* 3 Simple Professional Highlights */}
                <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                    <div className="flex items-center justify-center gap-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800/80 px-3.5 py-2.5 shadow-xs">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Fast Online Application</span>
                    </div>
                    <div className="flex items-center justify-center gap-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800/80 px-3.5 py-2.5 shadow-xs">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Transparent Lease Terms</span>
                    </div>
                    <div className="flex items-center justify-center gap-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800/80 px-3.5 py-2.5 shadow-xs">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>Digital QR Inspections</span>
                    </div>
                </div>

                {/* Action buttons */}
                <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                    <Link
                        href={register().url}
                        prefetch
                        className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.99]"
                    >
                        <span>Create Vendor Account</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        href={login().url}
                        prefetch
                        className="inline-flex h-11 sm:h-12 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-6 text-sm font-semibold text-slate-800 dark:text-slate-100 shadow-xs transition-colors hover:border-blue-500 hover:text-blue-600 dark:hover:border-slate-700 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                        Sign In to Account
                    </Link>
                </div>
            </div>
        </section>
    );
}
