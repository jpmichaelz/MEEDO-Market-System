import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

interface ErrorProps {
    status?: number;
}

const errorConfigs = {
    403: {
        label: 'ERROR_FORBIDDEN',
        title: 'Access Denied',
        description:
            "You don't have the required credentials to access this resource.",
        buttonText: 'Return Home',
    },
    404: {
        label: 'ERROR_NOT_FOUND',
        title: 'Page Not Found',
        description:
            'The page you are looking for does not exist or has been permanently moved.',
        buttonText: 'Return Home',
    },
    405: {
        label: 'ERROR_METHOD_NOT_ALLOWED',
        title: 'Method Not Allowed',
        description:
            'The HTTP method used for this request is not supported for this route.',
        buttonText: 'Return Home',
    },
    419: {
        label: 'ERROR_SESSION_EXPIRED',
        title: 'Session Timeout',
        description:
            'Your security token has expired. Please refresh and try again.',
        buttonText: 'Reload Page',
    },
    429: {
        label: 'ERROR_RATE_LIMITED',
        title: 'Too Many Requests',
        description:
            'You have exceeded the request limit. Please wait a moment before trying again.',
        buttonText: 'Retry Now',
    },
    500: {
        label: 'ERROR_INTERNAL_ERROR',
        title: 'Internal Server Error',
        description:
            'The server encountered an unexpected condition that prevented it from fulfilling the request.',
        buttonText: 'Return Home',
    },
    503: {
        label: 'ERROR_UNAVAILABLE',
        title: 'Service Maintenance',
        description:
            'The server is temporarily unable to handle the request due to maintenance or capacity.',
        buttonText: 'Check Status',
    },
};

export default function Error({ status }: ErrorProps) {
    const effectiveStatus = (status ?? 500) as keyof typeof errorConfigs;
    const config = errorConfigs[effectiveStatus] ?? errorConfigs[500];
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <>
            <Head title={`${effectiveStatus} — ${config.title}`} />

            {/* Deep Dark Base with subtle radial glow */}
            <div className="relative min-h-screen flex items-center justify-center bg-[#0f172a] px-6 text-zinc-100 overflow-hidden">
                {/* Background: Visible Pattern + Smooth Gradient */}
                <div className="absolute inset-0 bg-[#0f172a] overflow-hidden">
                    {/* 1. Gradient: Navy (Bottom) to Royal Blue (Top) */}
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#2563eb]" />

                    {/* 2. Increased Opacity: Makes the pattern stand out clearly */}
                    <div
                        className="absolute inset-0 opacity-[0.4]"
                        style={{
                            backgroundImage: `url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEMAAABkCAMAAADqvX3PAAAAKlBMVEUAAADX19fX19fBwcHT09PX19fW1tbT09PW1tbV1dXOzs7Ozs7BwcHV1dX5uIg2AAAADnRSTlMAPQAKH0czAAApFAAAAHys1goAAAHwSURBVHja7ZfdcuMwCEb1GUIDcd//dZuk2n5rZzCKOzuzFzo3+XNOBAIHtQosxwi0XUw/jjh2qN1pVzV43FJwJIDLuq5tvaNmzxeEZI5wWP/p9v0gypgGYhGH8fL28yyM7ycOJkFlJW3tZDHhRdBjIO22JR6a1BGMgTAWopvr6BC1jSB1MDWyXYfvkpDlg4iiV83lITiuoXZL+U4/ltcNq2MhogaYBWMYjYU8HHfSRdTrCIOLYImemrfz8dMO6DlVGYyFMWz3tmuGY6GgO1ikXVM51JDXurBO0nyEcyPTnvOXvmyb0hzqfV64jUUYw47Re9CZe6EbeC+M39+TcfK/gTFZuxZgOSag7aMASwGkrQW1Y2lLwXRMx3RMx3T8Pw67FpSOcA5RCccOcTMNL05aRw7Fn2kizA7+1VNH6ENAOBgOxiIK888dHPVqh+Q/yeknzQfHkhx+nqyjT0QFzDUd2Skp53lp7PdFnEkYIhzQv/KRzJUV0QdDSON5+S14CEW0vqSTiAPWWDknCLsY0BZxnNP0L/Z9YQEO8yznXZ2yNwfgTu7rNFgj9aamvS9eZljMTNOeoybSGNwQkvZ+3XrCU07t4HmWSBjDLBzEwdSzhMYcRPRZNYmgdjA1FyahcKQIqpKZs8N0TMd0TMd0/BvHF8n9f8tHo7HcAAAAAElFTkSuQmCC')`,
                            backgroundRepeat: 'repeat',
                        }}
                    />

                    {/* 3. Soft Glow for a modern, premium feel */}
                    <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-blue-500/20 blur-[150px]" />
                </div>

                {/* Main Container */}
                <div
                    className={`relative w-full max-w-4xl transition-all duration-700 ease-out border border-white/10 bg-slate-950/60 backdrop-blur-xl rounded-2xl p-10 sm:p-14 shadow-[0_20px_50px_rgba(0,0,0,0.5)] shadow-blue-950/40 ${
                        mounted
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-3'
                    }`}
                >
                    <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center">
                        {/* Status Code Layout */}
                        <div className="flex flex-col gap-1 w-full md:w-auto md:border-r md:border-white/10 md:pr-16">
                            <span className="font-mono text-sm text-blue-400 tracking-wider">
                                STATUS_CODE
                            </span>
                            <div className="text-8xl sm:text-9xl font-mono font-bold tracking-tighter bg-gradient-to-br from-white via-slate-200 to-blue-400 bg-clip-text text-transparent select-none tabular-nums">
                                {effectiveStatus}
                            </div>
                        </div>

                        {/* Content & Actions Layout */}
                        <div className="flex-1 space-y-10">
                            <div className="space-y-4">
                                {/* Error Label Tag */}
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-blue-500/30 bg-blue-500/10 font-mono text-sm text-blue-300">
                                    <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                                    {config.label}
                                </div>

                                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                                    {config.title}
                                </h1>

                                <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-xl">
                                    {config.description}
                                </p>
                            </div>

                            {/* Action Row */}
                            <div className="flex flex-col sm:flex-row gap-4 pt-2">
                                <Button
                                    asChild
                                    variant="default"
                                    className="rounded-lg font-semibold h-12 px-8 text-sm tracking-wide bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-500/25 border-none cursor-pointer"
                                >
                                    <a href="/">{config.buttonText}</a>
                                </Button>

                                <Button
                                    onClick={() => window.history.back()}
                                    variant="outline"
                                    className="rounded-lg font-semibold h-12 px-8 text-sm tracking-wide border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all cursor-pointer"
                                >
                                    Go Back
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
