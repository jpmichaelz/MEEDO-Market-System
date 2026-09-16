import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { login, register } from '@/routes';

export default function CallToAction() {
    return (
        <section className="border-t border-slate-800 bg-slate-900 py-12 sm:py-16 text-white dark:bg-slate-950">
            <div className="mx-auto max-w-4xl px-4 text-center sm:px-8 lg:px-12">
                <span className="inline-block rounded-full bg-blue-500/15 border border-blue-500/30 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-400">
                    Public Market Administration
                </span>
                <h2 className="mt-3 text-2xl min-[420px]:text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Ready to Start Your Business Journey?
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300 sm:text-lg max-w-2xl mx-auto">
                    Join hundreds of registered vendors in our modernized public
                    market system. Apply online, secure your stall, and manage your lease with ease.
                </p>

                {/* 3 Simple Professional Highlights */}
                <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/60 border border-slate-800 px-3 py-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                        <span>Fast Online Application</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/60 border border-slate-800 px-3 py-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                        <span>Transparent Lease Terms</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-800/60 border border-slate-800 px-3 py-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
                        <span>Digital QR Inspections</span>
                    </div>
                </div>

                {/* Action buttons */}
                <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
                    <Link
                        href={register().url}
                        prefetch
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm sm:text-base font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.99]"
                    >
                        <span>Create Vendor Account</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        href={login().url}
                        prefetch
                        className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 px-6 text-sm sm:text-base font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                    >
                        Sign In to Account
                    </Link>
                </div>
            </div>
        </section>
    );
}
