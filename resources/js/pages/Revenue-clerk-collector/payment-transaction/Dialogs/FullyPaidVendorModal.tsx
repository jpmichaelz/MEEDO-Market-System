import { CheckCircle2, CreditCard, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

interface FullyPaidVendorModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendorName: string;
    vendorId?: string | number;
    payments?: unknown[];
    onPayAdvance: () => void;
    onScanNext: () => void;
}

export default function FullyPaidVendorModal({
    isOpen,
    onClose,
    vendorName,
    vendorId,
    onPayAdvance,
    onScanNext,
}: FullyPaidVendorModalProps) {
    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                showCloseButton={true}
                className="w-[calc(100vw-2rem)] max-w-sm p-0 overflow-hidden rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-white dark:bg-[#11141F] shadow-xl"
            >
                {/* Green Theme Compact Header */}
                <div className="bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 p-4 sm:p-5 text-white text-center relative">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/20 border border-white/30 backdrop-blur-xs mb-2">
                        <CheckCircle2 className="h-6 w-6 text-white drop-shadow-xs" />
                    </div>

                    <DialogTitle className="text-base font-bold text-white tracking-tight">
                        Vendor is Fully Paid
                    </DialogTitle>
                    <p className="text-[11px] text-emerald-100 font-medium mt-0.5">
                        Account in Good Standing
                    </p>
                </div>

                {/* Simple & Clean Body Content */}
                <div className="p-4 sm:p-5 space-y-3">
                    <DialogDescription className="text-xs text-gray-600 dark:text-gray-300 text-center leading-relaxed">
                        <span className="font-bold text-gray-900 dark:text-white">
                            {vendorName}
                        </span>{' '}
                        {vendorId ? `(#${vendorId}) ` : ''}has no overdue or pending balance for this month.
                    </DialogDescription>

                    {/* Green Themed Advance Payment Note */}
                    <div className="p-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900/50 text-xs text-emerald-900 dark:text-emerald-200 text-center font-medium">
                        Would the vendor like to pay upcoming rent in advance?
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 pt-1">
                        {/* Primary: Pay in Advance with Green Theme */}
                        <Button
                            type="button"
                            onClick={onPayAdvance}
                            className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs gap-1.5 cursor-pointer"
                        >
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Pay in Advance</span>
                        </Button>

                        <div className="grid grid-cols-2 gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onScanNext}
                                className="h-8.5 rounded-xl border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium gap-1 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                            >
                                <RefreshCw className="h-3 w-3" />
                                <span>Scan Next</span>
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                onClick={onClose}
                                className="h-8.5 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-xs font-medium cursor-pointer"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
