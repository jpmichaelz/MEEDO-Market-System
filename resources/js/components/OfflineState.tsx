import { Button } from '@/components/ui/button';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import React, { useState } from 'react';

export interface OfflineStateProps {
    /** Main heading text. Defaults to "You're Offline" */
    title?: string;
    /** Subtitle/helper message. Defaults to "Check your internet connection and try again." */
    description?: string;
    /** Whether to display the retry button. Defaults to true. */
    showRetry?: boolean;
    /** Custom retry action callback. Defaults to verifying internet connection via ping. */
    onRetry?: () => void | Promise<void>;
    /** Text for the retry action button. Defaults to "Try Again". */
    actionText?: string;
    /** Optional secondary action slot (e.g. back button, cached link). */
    secondaryAction?: React.ReactNode;
    /** Optional custom icon to replace the default WifiOff visual. */
    icon?: React.ReactNode;
    /** Compact variant suited for embedded cards, widgets, or small table slots. */
    compact?: boolean;
    /** Whether the component should center itself in full-page / full-screen view. */
    fullPage?: boolean;
    /** Additional CSS classes for container styling. */
    className?: string;
}

/**
 * OfflineState
 *
 * A reusable, modern, and accessible UI component displayed when there is no internet connection.
 * Supports light & dark modes, responsive layouts, customizable copy, and interactive retry triggers.
 */
export function OfflineState({
    title = "You're Offline",
    description = 'Check your internet connection and try again.',
    showRetry = true,
    onRetry,
    actionText = 'Try Again',
    secondaryAction,
    icon,
    compact = false,
    fullPage = false,
    className,
}: OfflineStateProps) {
    const { retry, isReconnecting } = useConnectionState();
    const [isRetryingLocally, setIsRetryingLocally] = useState(false);

    const handleRetry = async () => {
        setIsRetryingLocally(true);
        try {
            if (onRetry) {
                await onRetry();
            } else {
                await retry();
            }
        } finally {
            // Provide a minimal smooth delay for visual feedback if instant
            setTimeout(() => {
                setIsRetryingLocally(false);
            }, 500);
        }
    };

    const isPending = isReconnecting || isRetryingLocally;

    if (compact) {
        return (
            <div
                className={cn(
                    'flex flex-col items-center justify-center p-4 text-center rounded-xl border border-dashed border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/10 text-slate-800 dark:text-slate-200',
                    className,
                )}
            >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 mb-2">
                    {icon || <WifiOff className="h-4 w-4" />}
                </div>
                <h4 className="text-sm font-semibold text-foreground tracking-tight">
                    {title}
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-xs leading-relaxed">
                    {description}
                </p>
                {showRetry && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRetry}
                        disabled={isPending}
                        className="mt-3 h-7 px-2.5 text-xs font-medium gap-1.5 shadow-xs border-amber-500/30 hover:bg-amber-100/50 dark:hover:bg-amber-900/30"
                    >
                        {isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin text-amber-600 dark:text-amber-400" />
                        ) : (
                            <RefreshCw className="h-3 w-3 text-muted-foreground" />
                        )}
                        {actionText}
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none',
                fullPage
                    ? 'min-h-[calc(100vh-10rem)] sm:min-h-[60vh] w-full'
                    : 'min-h-[280px] w-full',
                className,
            )}
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="flex flex-col items-center max-w-md w-full"
            >
                {/* Visual Icon Badge */}
                <div className="relative mb-4 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-3xl bg-amber-500/15 dark:bg-amber-500/10 blur-xl transform scale-125" />
                    <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-500/20 text-amber-600 dark:text-amber-400 shadow-sm">
                        {icon || (
                            <WifiOff className="h-8 w-8 sm:h-10 sm:w-10 stroke-[1.75]" />
                        )}
                    </div>
                </div>

                {/* Heading & Information */}
                <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
                    {title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground max-w-sm leading-relaxed">
                    {description}
                </p>

                {/* Actions */}
                {(showRetry || secondaryAction) && (
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 w-full">
                        {showRetry && (
                            <Button
                                type="button"
                                variant="default"
                                size="sm"
                                onClick={handleRetry}
                                disabled={isPending}
                                className="h-9 px-4 text-xs sm:text-sm font-medium gap-2 shadow-sm bg-amber-600 hover:bg-amber-700 text-white dark:bg-amber-600 dark:hover:bg-amber-700 transition-all cursor-pointer"
                            >
                                {isPending ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                    <RefreshCw className="h-3.5 w-3.5" />
                                )}
                                <span>
                                    {isPending ? 'Checking...' : actionText}
                                </span>
                            </Button>
                        )}
                        {secondaryAction}
                    </div>
                )}
            </motion.div>
        </div>
    );
}

export interface OfflineGuardProps {
    /** Content to render when online */
    children: React.ReactNode;
    /** Optional custom fallback to render when offline. Defaults to <OfflineState /> */
    fallback?: React.ReactNode;
    /** Full page mode for fallback styling */
    fullPage?: boolean;
}

/**
 * OfflineGuard
 *
 * Declarative component wrapper that conditionally renders child elements when online,
 * or the OfflineState fallback when offline.
 *
 * Usage:
 * ```tsx
 * <OfflineGuard>
 *   <LiveMapComponent />
 * </OfflineGuard>
 * ```
 */
export function OfflineGuard({
    children,
    fallback,
    fullPage = false,
}: OfflineGuardProps) {
    const { isOnline } = useConnectionState();

    if (!isOnline) {
        return <>{fallback || <OfflineState fullPage={fullPage} />}</>;
    }

    return <>{children}</>;
}
