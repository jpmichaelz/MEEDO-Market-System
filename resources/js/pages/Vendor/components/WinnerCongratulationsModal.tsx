import {
    ArrowRight,
    Building2,
    CheckCircle2,
    ShieldCheck,
    Store,
    Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';

interface WinnerCongratulationsModalProps {
    vendor?: {
        vendor_id: number;
        first_name: string;
    };
    statusDetails?: {
        rental_id: number;
        stall_number: string;
        establishment_name: string;
        monthly_rent: number;
        security_deposit_due_at: string | null;
    } | null;
}

export default function WinnerCongratulationsModal({
    vendor,
    statusDetails,
}: WinnerCongratulationsModalProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!vendor || !statusDetails) return;

        const storageKey = `meedo_vendor_winner_congratulated_${vendor.vendor_id}_${statusDetails.rental_id}`;
        const hasSeen = localStorage.getItem(storageKey);

        if (!hasSeen) {
            const timer = setTimeout(() => {
                setOpen(true);
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [vendor, statusDetails]);

    const handleDismiss = () => {
        if (vendor && statusDetails) {
            localStorage.setItem(
                `meedo_vendor_winner_congratulated_${vendor.vendor_id}_${statusDetails.rental_id}`,
                'true',
            );
        }
        setOpen(false);
    };

    if (!statusDetails) return null;

    const formattedDeadline = statusDetails.security_deposit_due_at
        ? new Date(statusDetails.security_deposit_due_at).toLocaleDateString(
              'en-US',
              {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
              },
          )
        : 'N/A';

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
                {/* Header Banner - Emerald & Gold Gradient */}
                <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 p-6 text-white text-center relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl pointer-events-none" />

                    <div className="mx-auto w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 flex items-center justify-center mb-3 shadow-lg transform rotate-3">
                        <Trophy className="w-8 h-8 text-yellow-300 animate-bounce" />
                    </div>

                    <DialogTitle className="text-xl sm:text-2xl font-black tracking-tight drop-shadow-xs">
                        Congratulations, {vendor?.first_name || 'Vendor'}! 🎉
                    </DialogTitle>
                    <DialogDescription className="text-xs sm:text-sm text-emerald-100 font-medium mt-1">
                        Your application has been selected for approval!
                    </DialogDescription>
                </div>

                <div className="p-5 space-y-4 bg-white dark:bg-slate-900">
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/40 p-4 space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200/80 dark:border-emerald-900/50">
                            <div className="flex items-center gap-2">
                                <Store className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                                <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                                    Stall #{statusDetails.stall_number}
                                </span>
                            </div>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                {statusDetails.establishment_name}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                            <div>
                                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                                    Security Deposit Due:
                                </span>
                                <strong className="text-slate-900 dark:text-white font-bold text-sm">
                                    ₱
                                    {Number(
                                        statusDetails.monthly_rent,
                                    ).toLocaleString()}
                                </strong>
                            </div>
                            <div>
                                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                                    Reservation Status:
                                </span>
                                <strong className="text-emerald-700 dark:text-emerald-400 font-bold text-xs">
                                    Reserved (Pending Deposit)
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 space-y-1.5 font-medium">
                        <p className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>
                                You were chosen as the winning applicant for
                                this stall location!
                            </span>
                        </p>
                        <p className="flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                            <span>
                                Settle your required security deposit of{' '}
                                <strong className="text-slate-900 dark:text-white font-bold">
                                    ₱{Number(statusDetails.monthly_rent).toLocaleString()}
                                </strong>{' '}
                                (equivalent to 1 month rent) at the Market
                                Revenue Collector office to activate your lease
                                and start operating your stall.
                            </span>
                        </p>
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            onClick={handleDismiss}
                            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs h-10 rounded-xl shadow-md gap-2"
                        >
                            <span>Proceed to Settle Deposit</span>
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
