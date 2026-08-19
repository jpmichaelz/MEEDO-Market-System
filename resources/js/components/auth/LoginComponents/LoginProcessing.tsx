import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import SystemLogo from '@/pages/Landing-Page/SystemLogo';

interface LoginProcessingProps {
    processing?: boolean;
    error?: string | null;
    success?: boolean;
    onDismissError?: () => void;
    absolute?: boolean;
}

export default function LoginProcessing({
    processing = false,
    error = null,
    success = false,
    onDismissError,
    absolute = false,
}: LoginProcessingProps) {
    // Auto dismiss error after 2 seconds if error is passed
    useEffect(() => {
        if (error && onDismissError) {
            const timer = setTimeout(() => {
                onDismissError();
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [error, onDismissError]);

    if (!processing && !error && !success) return null;

    return (
        <div
            className={`${absolute ? 'absolute' : 'fixed'} inset-0 z-[100] flex items-center justify-center bg-white/95 backdrop-blur-md animate-in fade-in duration-200`}
        >
            <div className="flex flex-col items-center gap-6 animate-in zoom-in-95 duration-300 max-w-sm px-6 text-center">
                {/* Logo */}
                <div className="relative z-10 scale-110 mb-2">
                    <SystemLogo />
                </div>

                {/* State Icons / Loaders */}
                {error ? (
                    <div className="flex flex-col items-center gap-3 animate-in zoom-in-90 duration-200">
                        <div className="rounded-full bg-red-100 p-3 text-red-600 shadow-sm">
                            <AlertCircle className="h-10 w-10 animate-bounce" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-lg font-bold text-slate-900">
                                Sign In Failed
                            </p>
                            <p className="text-sm font-medium text-red-600">
                                {error}
                            </p>
                            <p className="text-xs text-slate-400 pt-2">
                                Returning to login form in 2 seconds...
                            </p>
                        </div>
                    </div>
                ) : success ? (
                    /* Step 2: Second loading state (Login Processing / Going to Dashboard) */
                    <div className="flex flex-col items-center gap-3 animate-in zoom-in-90 duration-200">
                        <div className="rounded-full bg-emerald-100 p-3 text-emerald-600 shadow-sm ring-4 ring-emerald-50">
                            <CheckCircle2 className="h-10 w-10 animate-pulse" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-lg font-bold text-slate-900">
                                Credentials Verified!
                            </p>
                            <p className="text-sm text-slate-600 font-medium">
                                Login processing... Redirecting to dashboard...
                            </p>
                        </div>
                    </div>
                ) : (
                    /* Step 1: First loading state (Validating Credentials) */
                    <div className="flex flex-col items-center gap-3 animate-in zoom-in-90 duration-200">
                        {/* Modern Circle Loader */}
                        <div className="flex items-center gap-2 my-2">
                            <div
                                className="h-3 w-3 rounded-full bg-blue-600 animate-bounce"
                                style={{ animationDelay: '0ms' }}
                            />
                            <div
                                className="h-3 w-3 rounded-full bg-blue-600 animate-bounce"
                                style={{ animationDelay: '150ms' }}
                            />
                            <div
                                className="h-3 w-3 rounded-full bg-blue-600 animate-bounce"
                                style={{ animationDelay: '300ms' }}
                            />
                        </div>

                        {/* Loading Text */}
                        <div className="space-y-1">
                            <p className="text-lg font-semibold text-slate-800">
                                Validating credentials...
                            </p>
                            <p className="text-sm text-slate-500">
                                Checking your username and password...
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
