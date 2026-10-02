import { router } from '@inertiajs/react';
import {
    Calendar,
    CalendarCheck,
    CheckCircle2,
    Dices,
    Edit3,
    Hand,
    Sparkles,
    Trophy,
    UserCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { RentalApplication } from '../types';

interface RaffleDrawModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stallNumber: string;
    establishment: string;
    applications: RentalApplication[];
    onConfirmWinner: (application: RentalApplication, notes?: string) => void;
    defaultManualMode?: boolean;
    overrideJustification?: string | null;
}

export function RaffleDrawModal({
    open,
    onOpenChange,
    stallNumber,
    establishment,
    applications,
    onConfirmWinner,
    defaultManualMode = false,
    overrideJustification,
}: RaffleDrawModalProps) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number | null>(
        null,
    );
    const [winner, setWinner] = useState<RentalApplication | null>(null);
    const [isManualSelect, setIsManualSelect] = useState(false);
    const winnerCardRef = useRef<HTMLDivElement | null>(null);

    // Raffle scheduling state
    const [scheduleDate, setScheduleDate] = useState('');
    const [scheduleDay, setScheduleDay] = useState('');
    const [scheduleTime, setScheduleTime] = useState('');
    const [isScheduling, setIsScheduling] = useState(false);
    const [isRescheduling, setIsRescheduling] = useState(false);

    const todayStr = new Date().toISOString().split('T')[0];

    const setQuickSchedule = (daysFromNow: number, timeStr: string) => {
        const target = new Date();
        target.setDate(target.getDate() + daysFromNow);
        const pad = (num: number) => String(num).padStart(2, '0');
        const dayFormatted = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}`;
        setScheduleDay(dayFormatted);
        setScheduleTime(timeStr);
        setScheduleDate(`${dayFormatted}T${timeStr}`);
    };

    const currentScheduledDate = applications[0]?.scheduled_raffle_at;

    useEffect(() => {
        if (!open) {
            setIsSpinning(false);
            setHighlightedIndex(null);
            setWinner(null);
            setIsManualSelect(defaultManualMode);
            setScheduleDate('');
            setScheduleDay('');
            setScheduleTime('');
            setIsScheduling(false);
            setIsRescheduling(false);
        } else {
            setIsManualSelect(defaultManualMode);
            setIsRescheduling(false);
            if (applications[0]?.scheduled_raffle_at) {
                try {
                    const d = new Date(applications[0].scheduled_raffle_at);
                    const pad = (num: number) => String(num).padStart(2, '0');
                    const dayFormatted = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
                    const timeFormatted = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
                    setScheduleDay(dayFormatted);
                    setScheduleTime(timeFormatted);
                    setScheduleDate(`${dayFormatted}T${timeFormatted}`);
                } catch (e) {
                    const today = new Date();
                    const pad = (num: number) => String(num).padStart(2, '0');
                    const defaultDay = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
                    setScheduleDay(defaultDay);
                    setScheduleTime('');
                    setScheduleDate('');
                }
            } else {
                const today = new Date();
                const pad = (num: number) => String(num).padStart(2, '0');
                const defaultDay = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
                setScheduleDay(defaultDay);
                setScheduleTime('');
                setScheduleDate('');
            }
        }
    }, [open, defaultManualMode, applications]);

    const handleDayChange = (val: string) => {
        setScheduleDay(val);
        if (scheduleTime) {
            setScheduleDate(`${val}T${scheduleTime}`);
        } else {
            setScheduleDate(val);
        }
    };

    const handleTimeChange = (val: string) => {
        setScheduleTime(val);
        if (scheduleDay) {
            setScheduleDate(`${scheduleDay}T${val}`);
        }
    };

    const handleSaveSchedule = () => {
        if (!scheduleDate) return;
        setIsScheduling(true);

        const stallId = applications[0]?.stall_id;

        router.post(
            route('market-supervisor.rental-applications.schedule-raffle'),
            {
                stall_id: stallId,
                scheduled_raffle_at: scheduleDate,
            },
            {
                onSuccess: () => {
                    setIsScheduling(false);
                    setIsRescheduling(false);
                    toast.success(
                        isRescheduling
                            ? 'Raffle Draw Rescheduled Successfully'
                            : 'Raffle Draw Scheduled Successfully',
                    );
                },
                onError: (errors) => {
                    setIsScheduling(false);
                    const errorMsg =
                        Object.values(errors)[0] ||
                        'Failed to schedule raffle draw.';
                    toast.error(errorMsg);
                },
            },
        );
    };

    if (!applications || applications.length < 2) {
        return null;
    }

    const startRaffleDraw = () => {
        if (isSpinning) return;
        setIsSpinning(true);
        setWinner(null);
        setIsManualSelect(false);

        let counter = 0;
        const totalSpins = 30 + Math.floor(Math.random() * 10);
        let speed = 80;

        const spin = () => {
            counter++;
            const randomIndex = Math.floor(Math.random() * applications.length);
            setHighlightedIndex(randomIndex);

            if (counter >= totalSpins) {
                setIsSpinning(false);
                setWinner(applications[randomIndex]);
                // Scroll winner into view after a short delay
                setTimeout(() => {
                    winnerCardRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                    });
                }, 100);
                return;
            }

            if (counter > totalSpins - 10) {
                speed += 30;
            }

            setTimeout(spin, speed);
        };

        spin();
    };

    const handleSelectManualWinner = (app: RentalApplication) => {
        if (isSpinning) return;
        setWinner(app);
        setIsManualSelect(true);
    };

    const handleConfirm = () => {
        if (winner) {
            onConfirmWinner(winner, overrideJustification || undefined);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-800 shadow-2xl rounded-2xl p-0">
                {/* Header Banner */}
                <DialogHeader
                    className="p-4 sm:p-6 text-white bg-blue-600 dark:bg-blue-700"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                            <div className="p-2 sm:p-2.5 bg-white/20 rounded-xl border border-white/30 text-white shrink-0">
                                {defaultManualMode ? (
                                    <Hand className="w-5 h-5 sm:w-7 sm:h-7" />
                                ) : (
                                    <Dices className="w-5 h-5 sm:w-7 sm:h-7" />
                                )}
                            </div>
                            <div>
                                <DialogTitle className="text-base sm:text-xl font-extrabold text-white flex items-center gap-2">
                                    {defaultManualMode
                                        ? 'Manual Raffle — Select Winner'
                                        : 'Digital Raffle & Winner Selection'}
                                </DialogTitle>
                                <p className="text-[11px] sm:text-xs text-blue-100 font-semibold mt-0.5 sm:mt-1">
                                    Stall #{stallNumber} ({establishment}) •{' '}
                                    <span className="font-bold text-white">
                                        {applications.length} Competing
                                        Applicants
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                {/* Body */}
                <div className="p-3.5 sm:p-6 space-y-4 sm:space-y-6">
                    {/* Contestants list */}
                    <div className="space-y-2.5 sm:space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Competing Vendors ({applications.length})
                            </h4>
                            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                {defaultManualMode
                                    ? 'Click "Select" beside the winner from your physical draw'
                                    : 'Spin digitally or pick the winner from your manual raffle below'}
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {applications.map((app, idx) => {
                                const vendorName =
                                    `${app.vendor.first_name || ''} ${app.vendor.last_name || ''}`.trim() ||
                                    'Vendor';
                                const isHighlighted = highlightedIndex === idx;
                                const isSelectedWinner =
                                    winner?.application_id ===
                                    app.application_id;

                                // In digital raffle mode, once a winner is determined,
                                // cards are no longer clickable (only manual mode allows clicking).
                                const isDigitalWinnerLocked =
                                    !isManualSelect &&
                                    winner !== null &&
                                    !isSpinning;
                                const isClickable = !isDigitalWinnerLocked;

                                return (
                                    <div
                                        key={app.application_id}
                                        ref={
                                            isSelectedWinner
                                                ? winnerCardRef
                                                : null
                                        }
                                        onClick={
                                            isClickable
                                                ? () =>
                                                      handleSelectManualWinner(
                                                          app,
                                                      )
                                                : undefined
                                        }
                                        className={`p-3.5 rounded-xl border-2 transition-all duration-200 flex items-center justify-between ${
                                            isSelectedWinner
                                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-slate-900 dark:text-white shadow-lg ring-2 ring-emerald-500/50 scale-[1.02]'
                                                : isHighlighted
                                                  ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-600 text-slate-900 dark:text-white scale-[1.02] shadow-sm'
                                                  : isDigitalWinnerLocked
                                                    ? 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 opacity-50 cursor-not-allowed'
                                                    : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700/80 hover:border-blue-400 dark:hover:border-blue-600 cursor-pointer'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                                                    isSelectedWinner
                                                        ? 'bg-emerald-600 text-white'
                                                        : isHighlighted
                                                          ? 'bg-blue-600 text-white'
                                                          : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                                                }`}
                                            >
                                                {app.vendor.first_name?.[0] ||
                                                    'V'}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                                                    {vendorName}
                                                </p>
                                                <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 truncate">
                                                    {app.vendor
                                                        .contact_number ||
                                                        app.vendor.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="shrink-0 ml-2">
                                            {isSelectedWinner ? (
                                                <div className="flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-black px-2 py-0.5 rounded-md shadow-xs">
                                                    <Trophy className="w-3 h-3" />
                                                    <span>Winner!</span>
                                                </div>
                                            ) : isManualSelect || !winner ? (
                                                // Only show Select button in manual mode or when no winner yet
                                                <button
                                                    type="button"
                                                    disabled={isSpinning}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleSelectManualWinner(
                                                            app,
                                                        );
                                                    }}
                                                    className="h-7 px-2.5 text-[11px] font-bold rounded-md border border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-emerald-100 hover:text-emerald-800 hover:border-emerald-500 dark:hover:bg-emerald-900/50 dark:hover:text-emerald-300 dark:hover:border-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Select
                                                </button>
                                            ) : null}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Schedule Raffle Section */}
                    {!winner && !isSpinning && (
                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/85 space-y-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-blue-600" />{' '}
                                    Schedule Raffle Event
                                </h5>
                                {currentScheduledDate && isRescheduling && (
                                    <button
                                        type="button"
                                        onClick={() => setIsRescheduling(false)}
                                        className="text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline cursor-pointer"
                                    >
                                        Cancel Rescheduling
                                    </button>
                                )}
                            </div>

                            {currentScheduledDate && !isRescheduling ? (
                                /* Locked Read-Only State */
                                <div className="p-3.5 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-blue-600 text-white shrink-0">
                                            <CalendarCheck className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-blue-950 dark:text-blue-100">
                                                Confirmed Raffle Schedule
                                            </p>
                                            <p className="text-xs font-extrabold text-blue-700 dark:text-blue-300 mt-0.5">
                                                {new Date(
                                                    currentScheduledDate,
                                                ).toLocaleString('en-US', {
                                                    weekday: 'short',
                                                    month: 'long',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: 'numeric',
                                                    minute: '2-digit',
                                                    hour12: true,
                                                })}
                                            </p>
                                            <p className="text-[10px] text-blue-600/80 dark:text-blue-400/80 font-medium">
                                                Status: Locked • Competing
                                                vendors notified
                                            </p>
                                        </div>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsRescheduling(true)}
                                        className="border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 font-bold text-xs h-8 px-3 shrink-0 rounded-lg cursor-pointer transition-colors"
                                    >
                                        <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                                        Reschedule Event
                                    </Button>
                                </div>
                            ) : (
                                /* Unlocked Edit / Initial Schedule State */
                                <div className="space-y-2.5 pt-1">
                                    {isRescheduling ? (
                                        <div className="p-2 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                                            ⚠️ Rescheduling will update the
                                            event date and send an updated
                                            notification to competing vendors.
                                        </div>
                                    ) : (
                                        <p className="text-[11px] text-slate-500">
                                            No raffle event scheduled yet.
                                            Setting a date will lock the
                                            schedule and notify all competing
                                            vendors.
                                        </p>
                                    )}

                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                                            Quick Presets:
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuickSchedule(1, '10:00')
                                            }
                                            className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                                        >
                                            Tomorrow 10 AM
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuickSchedule(2, '14:00')
                                            }
                                            className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                                        >
                                            In 2 Days 2 PM
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuickSchedule(7, '10:00')
                                            }
                                            className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors"
                                        >
                                            Next Week 10 AM
                                        </button>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-end gap-3">
                                        <div className="flex-1 grid grid-cols-2 gap-3 w-full">
                                            <div className="flex flex-col gap-1">
                                                <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                    Raffle Date
                                                </label>
                                                <input
                                                    type="date"
                                                    min={todayStr}
                                                    value={scheduleDay}
                                                    onChange={(e) =>
                                                        handleDayChange(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg px-3 h-9 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-white"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                    Raffle Time
                                                </label>
                                                <input
                                                    type="time"
                                                    value={scheduleTime}
                                                    onChange={(e) =>
                                                        handleTimeChange(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg px-3 h-9 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 dark:text-white"
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            onClick={handleSaveSchedule}
                                            disabled={
                                                !scheduleDay ||
                                                !scheduleTime ||
                                                isScheduling
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-9 px-5 shrink-0 rounded-lg cursor-pointer transition-colors w-full sm:w-auto"
                                        >
                                            {isScheduling
                                                ? 'Saving...'
                                                : isRescheduling
                                                  ? 'Update Schedule'
                                                  : 'Save Schedule'}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Winner Confirmation Card */}
                    {winner && (
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500 rounded-xl text-center space-y-2 animate-fadeIn shadow-md">
                            <div className="inline-flex p-2.5 bg-emerald-600 text-white rounded-full">
                                {isManualSelect ? (
                                    <CheckCircle2 className="w-6 h-6" />
                                ) : (
                                    <Sparkles className="w-6 h-6" />
                                )}
                            </div>
                            <h3 className="text-base font-black text-emerald-950 dark:text-emerald-200">
                                {isManualSelect
                                    ? 'Manual Raffle Winner Selected'
                                    : '🎉 Digital Raffle Winner Selected!'}
                            </h3>
                            <p className="text-base font-extrabold text-slate-900 dark:text-white">
                                {winner.vendor.first_name}{' '}
                                {winner.vendor.last_name}
                            </p>
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Click "Confirm Winner" to approve this applicant
                                and notify them to pay the security deposit.
                            </p>
                        </div>
                    )}

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSpinning}
                            className="w-full sm:w-auto border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </Button>

                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                            {!defaultManualMode && (
                                <Button
                                    type="button"
                                    onClick={startRaffleDraw}
                                    disabled={isSpinning}
                                    className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 text-xs h-9 shadow-xs"
                                >
                                    <Dices
                                        className={`w-3.5 h-3.5 mr-1.5 ${isSpinning ? 'animate-spin' : ''}`}
                                    />
                                    {isSpinning
                                        ? 'Spinning...'
                                        : winner
                                          ? 'Digital Spin Again'
                                          : 'Digital Raffle Spin'}
                                </Button>
                            )}

                            {winner && (
                                <Button
                                    type="button"
                                    onClick={handleConfirm}
                                    className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 text-xs h-9 shadow-xs"
                                >
                                    <UserCheck className="w-3.5 h-3.5 mr-1.5" />
                                    Confirm Winner
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
