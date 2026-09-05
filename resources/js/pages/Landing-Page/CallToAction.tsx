import { Link } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { login, register } from '@/routes';

export default function CallToAction() {
    return (
        <section className="border-t border-slate-800 bg-slate-900 py-16 text-white dark:bg-slate-950">
            <div className="mx-auto max-w-4xl px-6 text-center sm:px-8 lg:px-12">
                <span className="inline-block rounded-full bg-blue-500/10 border border-blue-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blue-400">
                    Public Market Administration
                </span>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Ready to Start Your Business Journey?
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
                    Join hundreds of registered vendors in our modernized public
                    market system. Apply online and manage your lease with ease.
                </p>

                {/* 3 Simple Professional Highlights */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-300">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" />
                        <span>Fast Online Application</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" />
                        <span>Transparent Lease Terms</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-blue-400" />
                        <span>Digital QR Inspections</span>
                    </div>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                    <Link
                        href={register().url}
                        prefetch
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                    >
                        <span>Create Vendor Account</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                        href={login().url}
                        prefetch
                        className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 px-6 py-3 text-base font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                    >
                        Sign In to Account
                    </Link>
                </div>
            </div>
        </section>
    );
}
