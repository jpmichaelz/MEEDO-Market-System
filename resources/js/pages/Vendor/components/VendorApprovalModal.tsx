import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { router } from '@inertiajs/react';
import {
    ArrowRight,
    MapPin,
    PartyPopper,
    Receipt,
    ShieldCheck,
    Store,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface VendorApprovalModalProps {
    vendor?: {
        vendor_id: number;
        first_name: string;
        last_name: string;
        approval_status: string;
    };
    hasActiveRental?: boolean;
}

export default function VendorApprovalModal({
    vendor,
    hasActiveRental = false,
}: VendorApprovalModalProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!vendor || vendor.approval_status !== 'approved') return;

        // Check if vendor has already seen/dismissed the celebration modal
        const storageKey = `meedo_vendor_approved_welcomed_${vendor.vendor_id}`;
        const hasSeen = localStorage.getItem(storageKey);

        // If not seen and has no active rental yet (or just approved), show the greeting modal
        if (!hasSeen && !hasActiveRental) {
            // Slight delay so the page loads smoothly before triggering the dialog
            const timer = setTimeout(() => {
                setOpen(true);
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [vendor, hasActiveRental]);

    const handleDismiss = () => {
        if (vendor) {
            localStorage.setItem(
                `meedo_vendor_approved_welcomed_${vendor.vendor_id}`,
                'true',
            );
        }
        setOpen(false);
    };

    const handleApplyNow = () => {
        handleDismiss();
        router.visit('/vendor/rental-application');
    };

    if (!vendor || vendor.approval_status !== 'approved') return null;

    const firstName = vendor.first_name || 'Vendor';

    return (
        <Dialog open={open} onOpenChange={(val) => !val && handleDismiss()}>
            <DialogContent className="w-[calc(100%-2rem)] max-w-[560px] sm:w-full p-0 overflow-hidden border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xl rounded-2xl bg-white dark:bg-[#161B26] max-h-[92vh] flex flex-col [&>button]:text-white/80 [&>button]:hover:text-white [&>button]:top-3 [&>button]:right-3 sm:[&>button]:top-4 sm:[&>button]:right-4">
                {/* ─── Celebratory Top Banner ─── */}
                <div className="relative shrink-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 px-5 py-5 sm:px-6 sm:py-7 pr-10 sm:pr-12 text-white overflow-hidden">
                    {/* Background celebratory shapes / glow */}
                    <div className="absolute -right-8 -top-8 w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-white/10 blur-xl pointer-events-none" />
                    <div className="absolute -left-8 -bottom-8 w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-teal-400/20 blur-xl pointer-events-none" />

                    <div className="relative z-10 flex items-start gap-3 sm:gap-4">
                        <div className="flex h-11 w-11 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 shadow-inner">
                            <PartyPopper className="h-5 w-5 sm:h-7 sm:w-7 text-emerald-100 animate-bounce" />
                        </div>
                        <div className="space-y-1 min-w-0 flex-1">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] sm:text-[11px] font-bold text-emerald-100 border border-white/25">
                                <ShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-emerald-200 shrink-0" />
                                <span>Official Market Approval</span>
                            </div>
                            <DialogTitle className="text-lg sm:text-2xl font-black tracking-tight text-white leading-tight">
                                Congratulations, {firstName}! 🎉
                            </DialogTitle>
                            <DialogDescription className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed font-medium">
                                Your Letter of Intent & Vendor Account have been
                                officially approved by the Market Supervisor.
                            </DialogDescription>
                        </div>
                    </div>
                </div>

                {/* ─── Body & Next Steps Guidance ─── */}
                <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-4 overflow-y-auto flex-1 overscroll-contain">
                    <div className="space-y-1">
                        <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            What's Next? (3 Easy Steps to Move In)
                        </h3>
                    </div>

                    {/* Step Cards Grid */}
                    <div className="space-y-2 sm:space-y-2.5">
                        {/* Step 1 */}
                        <div className="flex items-start gap-3 sm:gap-3.5 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/70 dark:bg-slate-900/40">
                            <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] sm:text-xs border border-emerald-300/60 dark:border-emerald-800">
                                1
                            </div>
                            <div className="space-y-0.5 min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                                    <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>Choose Your Stall</span>
                                </div>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-normal sm:leading-relaxed">
                                    Browse available stalls with real-time rates
                                    on our interactive digital market map.
                                </p>
                            </div>
                        </div>

                        {/* Step 2 */}
                        <div className="flex items-start gap-3 sm:gap-3.5 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/70 dark:bg-slate-900/40">
                            <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-bold text-[11px] sm:text-xs border border-blue-300/60 dark:border-blue-800">
                                2
                            </div>
                            <div className="space-y-0.5 min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                                    <Store className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                    <span>Submit Rental Application</span>
                                </div>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-normal sm:leading-relaxed">
                                    Fill out your business requirements and
                                    submit for stall assignment.
                                </p>
                            </div>
                        </div>

                        {/* Step 3 */}
                        <div className="flex items-start gap-3 sm:gap-3.5 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50/70 dark:bg-slate-900/40">
                            <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-bold text-[11px] sm:text-xs border border-purple-300/60 dark:border-purple-800">
                                3
                            </div>
                            <div className="space-y-0.5 min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                                    <Receipt className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                                    <span>Start Operating & Billing</span>
                                </div>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-normal sm:leading-relaxed">
                                    Track payments, view receipts, and manage
                                    your daily market operations.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ─── Footer Action Buttons ─── */}
                    <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 sm:justify-end">
                        <Button
                            variant="ghost"
                            onClick={handleDismiss}
                            className="w-full sm:w-auto h-10 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white active:scale-[0.99] transition-transform"
                        >
                            Explore Dashboard First
                        </Button>

                        <Button
                            onClick={handleApplyNow}
                            className="w-full sm:w-auto h-10 text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white gap-1.5 shadow-md shadow-emerald-600/20 active:scale-[0.99] transition-transform"
                        >
                            <span>Apply for a Stall Now</span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
