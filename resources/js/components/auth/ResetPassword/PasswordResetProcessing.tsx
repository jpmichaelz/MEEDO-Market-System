import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import SystemLogo from '@/pages/Landing-Page/SystemLogo';

interface PasswordResetProcessingProps {
    processing: boolean;
}

export default function PasswordResetProcessing({
    processing,
}: PasswordResetProcessingProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!processing || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white animate-in fade-in duration-200">
            <div className="flex flex-col items-center gap-8 animate-in zoom-in-95 duration-300">
                {/* Logo */}
                <div className="relative z-10">
                    <SystemLogo />
                </div>

                {/* Modern Circle Loader */}
                <div className="flex items-center gap-2">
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
                <div className="text-center space-y-2">
                    <p className="text-lg font-semibold text-slate-800">
                        Sending Reset Link...
                    </p>
                    <p className="text-sm text-slate-500">
                        Please wait a moment
                    </p>
                </div>
            </div>
        </div>,
        document.body,
    );
}
