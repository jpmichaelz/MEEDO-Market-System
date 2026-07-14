import { Button } from '@/components/ui/button';
import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    Ban,
    SearchX,
    ServerCrash,
    ServerOff,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface ErrorProps {
    status?: number;
}

const errorConfigs = {
    403: {
        icon: Ban,
        accent: '#fb7185', // rose-400
        accentDim: 'rgba(251,113,133,0.12)',
        label: 'FORBIDDEN',
        title: 'Access denied',
        description: "You don't have permission to view this page.",
        buttonText: 'Back to safety',
    },
    404: {
        icon: SearchX,
        accent: '#38bdf8', // sky-400
        accentDim: 'rgba(56,189,248,0.12)',
        label: 'NOT FOUND',
        title: "This page doesn't exist",
        description: 'The link may be broken, or the page was moved.',
        buttonText: 'Back to safety',
    },
    419: {
        icon: AlertTriangle,
        accent: '#fbbf24', // amber-400
        accentDim: 'rgba(251,191,36,0.12)',
        label: 'SESSION EXPIRED',
        title: 'Your session timed out',
        description: 'Refresh the page and sign in again to continue.',
        buttonText: 'Reload page',
    },
    429: {
        icon: AlertTriangle,
        accent: '#fbbf24',
        accentDim: 'rgba(251,191,36,0.12)',
        label: 'TOO MANY REQUESTS',
        title: 'Slow down a bit',
        description: "You've sent too many requests. Try again shortly.",
        buttonText: 'Back to safety',
    },
    500: {
        icon: ServerCrash,
        accent: '#f97316', // orange-500
        accentDim: 'rgba(249,115,22,0.12)',
        label: 'SERVER ERROR',
        title: 'Something broke on our end',
        description: "It's not you — our system hit a snag.",
        buttonText: 'Try again',
    },
    503: {
        icon: ServerOff,
        accent: '#a78bfa', // violet-400
        accentDim: 'rgba(167,139,250,0.12)',
        label: 'UNAVAILABLE',
        title: 'Down for maintenance',
        description: "We're making improvements. Check back shortly.",
        buttonText: 'Check later',
    },
};

export default function Error({ status }: ErrorProps) {
    const effectiveStatus = (status ?? 500) as keyof typeof errorConfigs;
    const config = errorConfigs[effectiveStatus] ?? errorConfigs[500];
    const Icon = config.icon;
    const [mounted, setMounted] = useState(false);
    const [blink, setBlink] = useState(true);

    useEffect(() => {
        setMounted(true);
        const t = setInterval(() => setBlink((b) => !b), 600);
        return () => clearInterval(t);
    }, []);

    return (
        <>
            <Head title={`${effectiveStatus} — ${config.title}`} />
            <div className="min-h-screen flex items-center justify-center bg-[#0a0e13] px-4 py-10 sm:py-16">
                <div
                    className={`w-full max-w-sm transition-all duration-500 ease-out ${
                        mounted
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-3'
                    }`}
                >
                    {/* Window chrome card */}
                    <div className="rounded-xl border border-white/10 bg-[#10151c] shadow-2xl shadow-black/40 overflow-hidden">
                        {/* Title bar */}
                        <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/5 bg-white/[0.02]">
                            <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
                            <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
                            <span className="w-2.5 h-2.5 rounded-full bg-white/10" />
                            <span className="ml-2 text-[11px] font-mono text-white/30 tracking-wide">
                                meedo · system
                            </span>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-8 sm:px-8 sm:py-10 text-center">
                            {/* Icon */}
                            <div
                                className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-lg"
                                style={{ backgroundColor: config.accentDim }}
                            >
                                <Icon
                                    className="h-6 w-6"
                                    style={{ color: config.accent }}
                                    strokeWidth={2}
                                />
                            </div>

                            {/* Status readout */}
                            <div className="mb-4 flex items-center justify-center gap-2 font-mono text-xs tracking-widest text-white/40">
                                <span>STATUS</span>
                                <span className="text-white/15">/</span>
                                <span style={{ color: config.accent }}>
                                    {config.label}
                                </span>
                            </div>

                            {/* Code */}
                            <div
                                className="mb-3 font-mono text-6xl font-bold tracking-tight sm:text-7xl"
                                style={{ color: config.accent }}
                            >
                                {effectiveStatus}
                                <span
                                    className="ml-1 inline-block w-[3px] sm:w-1 align-middle"
                                    style={{
                                        height: '0.7em',
                                        backgroundColor: config.accent,
                                        opacity: blink ? 1 : 0,
                                    }}
                                />
                            </div>

                            {/* Title + description */}
                            <h1 className="mb-1.5 text-lg font-semibold text-white/90">
                                {config.title}
                            </h1>
                            <p className="mb-7 text-sm leading-relaxed text-white/45">
                                {config.description}
                            </p>

                            {/* Action */}
                            <Button
                                asChild
                                className="w-full rounded-lg font-medium text-[#0a0e13] hover:opacity-90 transition-opacity"
                                style={{ backgroundColor: config.accent }}
                            >
                                <a href="/">{config.buttonText}</a>
                            </Button>
                        </div>
                    </div>

                    {/* Footer hint */}
                    <p className="mt-4 text-center font-mono text-[11px] text-white/20">
                        error code {effectiveStatus}
                    </p>
                </div>
            </div>
        </>
    );
}
