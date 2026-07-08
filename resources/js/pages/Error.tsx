import { Button } from '@/components/ui/button';
import { Head } from '@inertiajs/react';
import { House, Lock, SearchX, ServerCrash, ServerOff } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ErrorProps {
    status?: number;
}

const errorConfigs = {
    403: {
        icon: Lock,
        color: 'from-rose-500 to-red-500',
        bgColor: 'from-rose-50 to-red-50',
        iconColor: 'text-rose-500',
        iconBgColor: 'bg-rose-100',
        title: '403: Forbidden',
        subtitle: 'Access Denied',
        description: "Sorry, you don't have permission to access this page.",
        buttonText: 'Go Back',
        animate: 'animate-pulse',
    },
    404: {
        icon: SearchX,
        color: 'from-indigo-500 to-violet-500',
        bgColor: 'from-indigo-50 to-violet-50',
        iconColor: 'text-indigo-500',
        iconBgColor: 'bg-indigo-100',
        title: '404: Not Found',
        subtitle: 'Page Missing',
        description: 'Sorry, the page you are looking for could not be found.',
        buttonText: 'Back to Home',
        animate: 'animate-bounce',
    },
    500: {
        icon: ServerCrash,
        color: 'from-amber-500 to-orange-500',
        bgColor: 'from-amber-50 to-orange-50',
        iconColor: 'text-amber-500',
        iconBgColor: 'bg-amber-100',
        title: '500: Server Error',
        subtitle: 'Something Went Wrong',
        description: 'Whoops, our servers are having a moment.',
        buttonText: 'Try Again',
        animate: 'animate-shake',
    },
    503: {
        icon: ServerOff,
        color: 'from-cyan-500 to-sky-500',
        bgColor: 'from-cyan-50 to-sky-50',
        iconColor: 'text-cyan-500',
        iconBgColor: 'bg-cyan-100',
        title: '503: Service Unavailable',
        subtitle: 'Down for Maintenance',
        description:
            'Sorry, we are doing some maintenance. Please check back soon.',
        buttonText: 'Check Later',
        animate: 'animate-pulse',
    },
};

export default function Error({ status }: ErrorProps) {
    const effectiveStatus = status || 500;
    const config =
        errorConfigs[effectiveStatus as keyof typeof errorConfigs] ||
        errorConfigs[500];
    const Icon = config.icon;
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <>
            <Head title={config.title} />
            <div
                className={`min-h-screen bg-gradient-to-br ${config.bgColor} flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden`}
            >
                {/* Background decorative elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div
                        className={`absolute -top-40 -right-40 w-96 h-96 rounded-full bg-gradient-to-br ${config.color} opacity-10 blur-3xl`}
                    />
                    <div
                        className={`absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-gradient-to-tr ${config.color} opacity-10 blur-3xl`}
                    />
                </div>

                {/* Main content */}
                <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-2xl">
                    <div
                        className={`text-center transition-all duration-700 transform ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
                    >
                        {/* Floating icon container */}
                        <div className="relative inline-block mb-8">
                            <div
                                className={`absolute inset-0 rounded-full ${config.iconBgColor} p-12 blur-3xl opacity-50 animate-pulse`}
                            />
                            <div
                                className={`relative ${config.iconBgColor} rounded-full p-8 shadow-2xl inline-block ${config.animate}`}
                            >
                                <Icon
                                    className={`w-24 h-24 ${config.iconColor}`}
                                    strokeWidth={1.5}
                                />
                            </div>
                        </div>

                        {/* Status code display */}
                        <div className="mb-6">
                            <span
                                className={`inline-block text-9xl font-black bg-gradient-to-r ${config.color} bg-clip-text text-transparent tracking-tighter`}
                            >
                                {effectiveStatus}
                            </span>
                        </div>

                        {/* Title */}
                        <div className="mb-2">
                            <h2 className="text-3xl font-bold text-gray-800 tracking-tight">
                                {config.subtitle}
                            </h2>
                        </div>

                        {/* Description */}
                        <div className="mb-10">
                            <p className="text-xl text-gray-600 leading-relaxed max-w-md mx-auto">
                                {config.description}
                            </p>
                        </div>

                        {/* Button */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                            <Button
                                asChild
                                className={`group relative inline-flex items-center gap-3 px-8 py-6 text-lg font-semibold text-white transition-all duration-300 bg-gradient-to-r ${config.color} rounded-2xl shadow-lg hover:shadow-2xl hover:scale-105 hover:-translate-y-1 active:scale-95`}
                            >
                                <a href="/" className="flex items-center gap-3">
                                    <House className="h-5 w-5 group-hover:animate-spin-slow" />
                                    {config.buttonText}
                                </a>
                            </Button>
                        </div>

                        {/* Decorative bottom elements */}
                        <div className="mt-16 flex justify-center gap-8 opacity-30">
                            <div
                                className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                                style={{ animationDelay: '0ms' }}
                            />
                            <div
                                className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                                style={{ animationDelay: '150ms' }}
                            />
                            <div
                                className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
                                style={{ animationDelay: '300ms' }}
                            />
                        </div>
                    </div>
                </div>

                {/* Custom animations */}
                <style>{`
                    @keyframes bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-10px); }
                    }
                    @keyframes spin-slow {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                    @keyframes shake {
                        0%, 100% { transform: translateX(0); }
                        25% { transform: translateX(-5px); }
                        75% { transform: translateX(5px); }
                    }
                    .animate-bounce-slow {
                        animation: bounce 3s ease-in-out infinite;
                    }
                    .animate-shake {
                        animation: shake 0.5s ease-in-out infinite;
                    }
                `}</style>
            </div>
        </>
    );
}
