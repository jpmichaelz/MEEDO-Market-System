import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader2, WifiOff, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useConnectionState } from '@/hooks/useOnlineStatus';

function formatRelativeTime(date: Date | null): string {
    if (!date) return 'Not synced recently';
    const now = new Date();
    const diffSeconds = Math.max(
        0,
        Math.floor((now.getTime() - date.getTime()) / 1000),
    );

    if (diffSeconds < 60) {
        return 'Just now';
    }
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
        return `${diffMinutes}m ago`;
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
        return `${diffHours}h ago`;
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function NetworkStatusBanner() {
    const { isOnline, isReconnecting, lastOnlineAt } = useConnectionState();
    const [wasOffline, setWasOffline] = useState(false);
    const [showReconnected, setShowReconnected] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (!isOnline) {
            setWasOffline(true);
            setShowReconnected(false);
            setIsDismissed(false); // Reset dismissal on new offline or reconnecting state
            if (timerRef.current) clearTimeout(timerRef.current);
        } else if (wasOffline) {
            // Switched back confirmed online -> show brief confirmation
            setShowReconnected(true);
            setIsDismissed(false);
            timerRef.current = setTimeout(() => {
                setShowReconnected(false);
                setWasOffline(false);
            }, 3500);
        }

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [isOnline, wasOffline]);

    const isVisible =
        (!isOnline || showReconnected || isReconnecting) && !isDismissed;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    className={`fixed top-16 md:top-20 right-3 sm:right-6 z-50 max-w-[calc(100vw-1.5rem)] sm:max-w-xs rounded-xl p-3 shadow-xl border backdrop-blur-md flex items-start gap-2.5 select-none ${
                        isReconnecting
                            ? 'bg-sky-600/95 border-sky-700/40 text-white shadow-sky-900/20'
                            : !isOnline
                              ? 'bg-amber-500/95 dark:bg-amber-600/95 border-amber-600/40 text-amber-950 dark:text-white shadow-amber-900/20'
                              : 'bg-emerald-600/95 border-emerald-700/40 text-white shadow-emerald-900/20'
                    }`}
                >
                    {/* Status Icon */}
                    <div className="shrink-0 pt-0.5">
                        {isReconnecting ? (
                            <div className="p-1.5 rounded-lg bg-white/20">
                                <Loader2 className="size-4 shrink-0 text-white animate-spin" />
                            </div>
                        ) : !isOnline ? (
                            <div className="relative flex items-center justify-center p-1.5 rounded-lg bg-black/10 dark:bg-black/20">
                                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-80" />
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600 ring-1 ring-white" />
                                </span>
                                <WifiOff className="size-4 shrink-0 text-current" />
                            </div>
                        ) : (
                            <div className="p-1.5 rounded-lg bg-white/20">
                                <CheckCircle2 className="size-4 shrink-0 text-white" />
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-1">
                        <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-xs sm:text-sm tracking-tight">
                                {isReconnecting
                                    ? 'Reconnecting...'
                                    : !isOnline
                                      ? 'Offline Mode'
                                      : 'Back Online'}
                            </span>
                        </div>
                        <p className="text-[11px] sm:text-xs opacity-90 leading-tight mt-0.5">
                            {isReconnecting ? (
                                'Verifying internet connection...'
                            ) : !isOnline ? (
                                <>
                                    No internet.{' '}
                                    <span className="font-medium opacity-95">
                                        Last synced:{' '}
                                        {formatRelativeTime(lastOnlineAt)}
                                    </span>
                                </>
                            ) : (
                                'Connection restored. Sync is active.'
                            )}
                        </p>
                    </div>

                    {/* Dismiss Button */}
                    <button
                        type="button"
                        onClick={() => setIsDismissed(true)}
                        className="shrink-0 p-1 rounded-md opacity-70 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10 transition-opacity"
                        aria-label="Dismiss network alert"
                        title="Dismiss"
                    >
                        <X className="size-3.5" />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
