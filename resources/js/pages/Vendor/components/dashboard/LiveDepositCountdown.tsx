import { AlertCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface LiveDepositCountdownProps {
    dueAt: string;
    isOverdue?: boolean;
}

export default function LiveDepositCountdown({
    dueAt,
    isOverdue = false,
}: LiveDepositCountdownProps) {
    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
        isExpired: boolean;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false });

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(dueAt) - +new Date();
            if (difference <= 0) {
                return {
                    days: 0,
                    hours: 0,
                    minutes: 0,
                    seconds: 0,
                    isExpired: true,
                };
            }

            return {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
                isExpired: false,
            };
        };

        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [dueAt]);

    if (timeLeft.isExpired || isOverdue) {
        return (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 dark:bg-rose-950/40 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold shadow-xs">
                <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse shrink-0" />
                <span>Deposit Deadline Expired</span>
            </div>
        );
    }

    const timeUnits = [
        { label: 'Days', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Mins', value: timeLeft.minutes },
        { label: 'Secs', value: timeLeft.seconds, isSec: true },
    ];

    return (
        <div className="flex items-center gap-1.5 sm:gap-2">
            {timeUnits.map((unit, idx) => (
                <React.Fragment key={unit.label}>
                    <div className="flex flex-col items-center">
                        <div className="w-11 sm:w-13 h-11 sm:h-13 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center justify-center relative overflow-hidden group">
                            <span
                                className={`text-base sm:text-xl font-black font-mono tracking-tight ${
                                    unit.isSec
                                        ? 'text-amber-600 dark:text-amber-400 animate-pulse'
                                        : 'text-slate-900 dark:text-white'
                                }`}
                            >
                                {String(unit.value).padStart(2, '0')}
                            </span>
                        </div>
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-1">
                            {unit.label}
                        </span>
                    </div>
                    {idx < timeUnits.length - 1 && (
                        <span className="text-slate-300 dark:text-slate-700 font-bold text-sm -mt-3.5">
                            :
                        </span>
                    )}
                </React.Fragment>
            ))}
        </div>
    );
}

