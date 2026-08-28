import { AlertCircle, AlertTriangle, Lock } from 'lucide-react';

interface AttemptLockoutAlertProps {
    attemptsLeft: number | null;
    lockoutSeconds: number;
    className?: string;
}

export default function AttemptLockoutAlert({
    attemptsLeft,
    lockoutSeconds,
    className = '',
}: AttemptLockoutAlertProps) {
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (mins > 0) {
            return `${mins}m ${secs.toString().padStart(2, '0')}s`;
        }
        return `${secs}s`;
    };

    // State 1: Active Lockout with Live Countdown Timer
    if (lockoutSeconds > 0) {
        return (
            <div
                className={`relative overflow-hidden rounded-xl border border-red-300 bg-red-50/95 p-3.5 text-red-900 shadow-sm animate-in fade-in zoom-in-95 duration-200 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200 ${className}`}
                role="alert"
                aria-live="assertive"
            >
                <div className="flex items-start gap-3">
                    <div className="relative mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/60">
                        <Lock className="h-4 w-4 text-red-600 dark:text-red-400 animate-pulse" />
                    </div>
                    <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
                                Account Temporarily Locked
                            </h4>
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-200/80 px-2 py-0.5 text-[11px] font-bold text-red-800 tabular-nums dark:bg-red-900/80 dark:text-red-200">
                                ⏳ {formatTime(lockoutSeconds)}
                            </span>
                        </div>
                        <p className="text-xs text-red-700/90 leading-relaxed dark:text-red-300/90">
                            Too many failed login attempts. Please wait{' '}
                            <span className="font-bold text-red-900 dark:text-red-100 tabular-nums">
                                {formatTime(lockoutSeconds)}
                            </span>{' '}
                            before attempting to log in again.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // State 2: Last Attempt Critical Warning (1 attempt left)
    if (attemptsLeft === 1) {
        return (
            <div
                className={`relative overflow-hidden rounded-xl border border-amber-300 bg-amber-50/95 p-3.5 text-amber-950 shadow-sm animate-in fade-in zoom-in-95 duration-200 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 ${className}`}
                role="alert"
            >
                <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/60">
                        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                                Final Attempt Warning
                            </h4>
                            <span className="inline-flex items-center rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-900/80 dark:text-amber-100">
                                1 Attempt Left
                            </span>
                        </div>
                        <p className="text-xs text-amber-800/90 leading-relaxed dark:text-amber-300/90">
                            You have{' '}
                            <strong className="font-semibold text-amber-950 dark:text-amber-100">
                                1 attempt remaining
                            </strong>
                            . If this attempt fails, login will be temporarily
                            locked for security.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // State 2: 2 Attempts Remaining Caution Warning
    if (attemptsLeft === 2) {
        return (
            <div
                className={`relative overflow-hidden rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-amber-900 shadow-xs animate-in fade-in zoom-in-95 duration-200 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-300 ${className}`}
                role="alert"
            >
                <div className="flex items-center gap-2.5">
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <p className="text-xs font-medium leading-tight">
                        <strong className="font-semibold">Caution:</strong> 2
                        login attempts remaining before temporary lockout.
                    </p>
                </div>
            </div>
        );
    }

    return null;
}
