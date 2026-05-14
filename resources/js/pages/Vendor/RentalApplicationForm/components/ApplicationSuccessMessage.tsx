import { CheckCircle2 } from 'lucide-react';

export default function ApplicationSuccessMessage() {
    return (
        <>
            <div className="p-4 sm:p-6 transition-all duration-700">
                <div className="max-w-md mx-auto pt-4 sm:pt-8">
                    <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-xl shadow-lg border border-emerald-200/30 dark:border-emerald-800/30 p-6 sm:p-8 transform transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
                        <div className="text-center space-y-5">
                            {/* Success Icon with Animation */}
                            <div className="relative inline-flex">
                                <div className="absolute inset-0 bg-emerald-400/20 rounded-full animate-ping"></div>
                                <div className="relative bg-gradient-to-br from-emerald-400 to-emerald-600 w-16 h-16 rounded-full flex items-center justify-center shadow-md transform transition-all duration-500 scale-100 hover:scale-105">
                                    <CheckCircle2 className="w-8 h-8 text-white drop-shadow-sm" />
                                </div>
                            </div>

                            {/* Success Message */}
                            <div className="space-y-2">
                                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
                                    Application Submitted!
                                </h1>
                                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
                                    Your rental application has been
                                    successfully submitted and is now under
                                    review.
                                </p>
                            </div>

                            {/* Status Card */}
                            <div className="bg-gradient-to-r from-amber-50/80 to-orange-50/80 dark:from-amber-900/30 dark:to-orange-900/30 border border-amber-200/50 dark:border-amber-800/50 rounded-lg p-4 backdrop-blur-sm">
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <div className="relative">
                                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                                        <div className="absolute inset-0 w-2 h-2 bg-amber-400 rounded-full animate-ping"></div>
                                    </div>
                                    <span className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                                        Status: Pending Review
                                    </span>
                                </div>
                                <p className="text-xs text-amber-700 dark:text-amber-300 text-center">
                                    Notification will be sent once a decision is
                                    made.
                                </p>
                            </div>

                            {/* Redirect Indicator */}
                            <div className="flex flex-col items-center space-y-3 pt-2">
                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                    <span>Redirecting to applications</span>
                                    <div className="flex gap-1">
                                        <div
                                            className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: '0ms' }}
                                        ></div>
                                        <div
                                            className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: '150ms' }}
                                        ></div>
                                        <div
                                            className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: '300ms' }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full max-w-[200px] bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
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
