import { LogOut } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import SystemLogo from '@/pages/Landing-Page/SystemLogo';

export interface LogoutLoadingProps {
    /**
     * Explicit control over whether the logout animation is displayed.
     * If undefined, the component will automatically listen to Inertia visits to /logout.
     */
    isLoading?: boolean;
    title?: string;
    message?: string;
    className?: string;
}

/**
 * Global & Reusable Logout Loading Animation Component
 * Automatically displays a sleek loading screen when logging out of the MEEDO system.
 */
export const LogoutLoading: React.FC<LogoutLoadingProps> = ({
    isLoading: explicitIsLoading,
    title = 'Signing Out...',
    message = 'Ending your session and securing your account...',
    className = '',
}) => {
    const [isAutoLoading, setIsAutoLoading] = useState(false);

    useEffect(() => {
        // If explicit prop is provided, do not bind router listeners
        if (explicitIsLoading !== undefined) return;

        const removeBeforeListener = router.on('before', (event) => {
            const visit = event.detail.visit;
            const url = typeof visit.url === 'string' ? visit.url : visit.url.pathname;
            
            // Check if the current visit is targeting logout
            if (url.endsWith('/logout') || url.includes('/logout')) {
                setIsAutoLoading(true);
            }
        });

        const removeFinishListener = router.on('finish', (event) => {
            if (event.detail.visit.cancelled || event.detail.visit.interrupted) {
                setIsAutoLoading(false);
            }
        });

        const removeCancelListener = router.on('cancel', () => setIsAutoLoading(false));
        const removeErrorListener = router.on('error', () => setIsAutoLoading(false));

        return () => {
            removeBeforeListener();
            removeFinishListener();
            removeCancelListener();
            removeErrorListener();
        };
    }, [explicitIsLoading]);

    const show = explicitIsLoading !== undefined ? explicitIsLoading : isAutoLoading;

    if (!show) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md animate-in fade-in duration-300 ${className}`}
        >
            <div className="flex flex-col items-center gap-6 animate-in zoom-in-95 duration-300 max-w-sm px-6 text-center">
                {/* MEEDO System Logo */}
                <div className="relative z-10 scale-110 mb-1 drop-shadow-sm">
                    <SystemLogo />
                </div>

                {/* Animated Logout Badge & Wave Effect */}
                <div className="relative flex items-center justify-center my-1">
                    <div className="absolute h-16 w-16 rounded-full bg-red-500/10 dark:bg-red-500/20 animate-ping duration-1000" />
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 ring-4 ring-red-100 dark:ring-red-900/30 shadow-sm">
                        <LogOut className="h-6 w-6 animate-pulse" />
                    </div>
                </div>

                {/* 3-Dot Bounce Indicator */}
                <div className="flex items-center gap-2">
                    <div
                        className="h-2.5 w-2.5 rounded-full bg-red-500 animate-bounce"
                        style={{ animationDelay: '0ms' }}
                    />
                    <div
                        className="h-2.5 w-2.5 rounded-full bg-red-500 animate-bounce"
                        style={{ animationDelay: '150ms' }}
                    />
                    <div
                        className="h-2.5 w-2.5 rounded-full bg-red-500 animate-bounce"
                        style={{ animationDelay: '300ms' }}
                    />
                </div>

                {/* Status Typography */}
                <div className="space-y-1.5">
                    <h3 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
                        {title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                        {message}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LogoutLoading;
