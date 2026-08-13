import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    CheckCircle2,
    Dices,
    Hand,
    Sparkles,
    Trophy,
    UserCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { RentalApplication } from '../types';

interface RaffleDrawModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stallNumber: string;
    establishment: string;
    applications: RentalApplication[];
    onConfirmWinner: (application: RentalApplication) => void;
    defaultManualMode?: boolean;
}

export function RaffleDrawModal({
    open,
    onOpenChange,
    stallNumber,
    establishment,
    applications,
    onConfirmWinner,
    defaultManualMode = false,
}: RaffleDrawModalProps) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number | null>(
        null,
    );
    const [winner, setWinner] = useState<RentalApplication | null>(null);
    const [isManualSelect, setIsManualSelect] = useState(false);
    const winnerCardRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) {
            setIsSpinning(false);
            setHighlightedIndex(null);
            setWinner(null);
            setIsManualSelect(defaultManualMode);
        } else {
            // When opening in manual mode, pre-set the flag
            setIsManualSelect(defaultManualMode);
        }
    }, [open, defaultManualMode]);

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
            onConfirmWinner(winner);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-800 shadow-2xl rounded-2xl overflow-hidden p-0">
                {/* Header Banner */}
                <DialogHeader
                    className={`p-6 text-white ${defaultManualMode ? 'bg-blue-600 dark:bg-blue-700' : 'bg-blue-600 dark:bg-blue-700'}`}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-white/20 rounded-xl border border-white/30 text-white shrink-0">
                                {defaultManualMode ? (
                                    <Hand className="w-7 h-7" />
                                ) : (
                                    <Dices className="w-7 h-7" />
                                )}
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-extrabold text-white flex items-center gap-2">
                                    {defaultManualMode
                                        ? 'Manual Raffle — Select Winner'
                                        : 'Digital Raffle & Winner Selection'}
                                </DialogTitle>
                                <p className="text-xs text-blue-100 font-semibold mt-1">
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
                <div className="p-6 space-y-6">
                    {/* Contestants list */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Competing Vendors ({applications.length})
                            </h4>
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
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
