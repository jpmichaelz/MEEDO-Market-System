import { CheckCircle2 } from 'lucide-react';

export default function ApplicationSuccessMessage() {
    return (
        <>
            <div className="min-h-screen p-3 sm:p-4 md:p-6 bg-gradient-to-br from-emerald-50/30 via-slate-100/30 to-blue-50/30 dark:from-emerald-900/20 dark:via-gray-900/20 dark:to-blue-900/20 transition-all duration-700">
                <div className="max-w-2xl mx-auto pt-12 sm:pt-16">
                    <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-2xl shadow-xl border border-emerald-200/30 dark:border-emerald-800/30 p-8 sm:p-12 transform transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
                        <div className="text-center space-y-8">
                            {/* Success Icon with Animation */}
                            <div className="relative inline-flex">
                                <div className="absolute inset-0 bg-emerald-400/20 rounded-full animate-ping"></div>
                                <div className="relative bg-gradient-to-br from-emerald-400 to-emerald-600 w-24 h-24 rounded-full flex items-center justify-center shadow-lg transform transition-all duration-500 scale-100 hover:scale-105">
                                    <CheckCircle2 className="w-12 h-12 text-white drop-shadow-sm" />
                                </div>
                            </div>

                            {/* Success Message */}
                            <div className="space-y-3">
                                <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                                    Application Submitted!
                                </h1>
                                <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                                    Your rental application has been
                                    successfully submitted and is now under
                                    review by the Market Supervisor.
                                </p>
                            </div>

                            {/* Status Card */}
                            <div className="bg-gradient-to-r from-amber-50/80 to-orange-50/80 dark:from-amber-900/30 dark:to-orange-900/30 border border-amber-200/50 dark:border-amber-800/50 rounded-xl p-6 backdrop-blur-sm">
                                <div className="flex items-center justify-center gap-3 mb-3">
                                    <div className="relative">
                                        <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></div>
                                        <div className="absolute inset-0 w-3 h-3 bg-amber-400 rounded-full animate-ping"></div>
                                    </div>
                                    <span className="font-semibold text-amber-800 dark:text-amber-200">
                                        Status: Pending Review
                                    </span>
                                </div>
                                <p className="text-sm text-amber-700 dark:text-amber-300 text-center">
                                    You'll receive a notification once a
                                    decision has been made (typically 3-5
                                    business days).
                                </p>
                            </div>

                            {/* Redirect Indicator */}
                            <div className="flex flex-col items-center space-y-4 pt-4">
                                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                                    <span>
                                        Redirecting to your applications
                                    </span>
                                    <div className="flex gap-1">
                                        <div
                                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: '0ms' }}
                                        ></div>
                                        <div
                                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: '150ms' }}
                                        ></div>
                                        <div
                                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: '300ms' }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full max-w-xs bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full rounded-full animate-pulse"
                                        style={{
                                            animation:
                                                'shimmer 1.5s ease-in-out infinite',
                                            backgroundSize: '200% 100%',
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add custom animation styles */}
            <style>{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
                @keyframes animate-in {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-in {
                    animation: animate-in 0.6s ease-out;
                }
            `}</style>
        </>
    );
}
