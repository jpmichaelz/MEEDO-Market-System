import SystemLogo from '@/pages/Landing-Page/SystemLogo';
import React from 'react';

const ProcessingStep: React.FC = () => (
    <div className="space-y-6 flex flex-col items-center justify-center py-10 text-center">
        {/* Logo */}
        <div className="relative z-10 scale-110 mb-2">
            <SystemLogo />
        </div>

        {/* 3-Dot Bouncing Loader (Matching Login Processing) */}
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

        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Processing Application
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
                We are finalizing your rental application. This may take a few
                moments...
            </p>
        </div>

        <div className="w-full max-w-md bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 rounded-lg p-4 text-left text-sm mt-4">
            <div className="flex gap-2.5 items-start">
                <div className="text-blue-600 dark:text-blue-400 mt-0.5 font-bold">
                    i
                </div>
                <div className="text-blue-800 dark:text-blue-200">
                    <p className="font-medium">What happens next?</p>
                    <p className="mt-1">
                        1. Secure document verification
                        <br />
                        2. Rental background check
                        <br />
                        3. Final approval from administration
                    </p>
                </div>
            </div>
        </div>
    </div>
);

export default ProcessingStep;
