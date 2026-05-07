import { AlertCircle, FileText, Upload } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface IsApprovedDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendorName: string;
}

export const IsApprovedDialog: React.FC<IsApprovedDialogProps> = ({
    open,
    onOpenChange,
    vendorName,
}) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                <div className="space-y-6">
                    {/* Header with gradient background */}
                    <DialogHeader className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-700">
                        <div className="flex items-center justify-center w-16 h-16 mx-auto bg-gradient-to-br from-amber-400 to-orange-500 rounded-full shadow-lg transition-all duration-300 hover:scale-105">
                            <AlertCircle className="h-8 w-8 text-white" />
                        </div>
                        <DialogTitle className="text-center text-xl font-bold text-slate-900 dark:text-white transition-colors duration-300">
                            Cannot Approve Vendor
                        </DialogTitle>
                    </DialogHeader>

                    <DialogDescription className="space-y-6 text-base">
                        {/* Vendor name display */}
                        <div className="text-center">
                            <p className="text-lg font-medium text-slate-700 dark:text-slate-300">
                                <span className="font-bold text-slate-900 dark:text-white bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
                                    {vendorName}
                                </span>
                            </p>
                            <p className="text-slate-600 dark:text-slate-400 mt-2">
                                cannot be approved at this time
                            </p>
                        </div>

                        {/* Requirement card */}
                        <div className="relative overflow-hidden rounded-2xl border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-6 transition-all duration-300 hover:shadow-lg">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full -mr-16 -mt-16 transition-all duration-500"></div>

                            <div className="relative flex items-start gap-4">
                                <div className="flex-shrink-0">
                                    <div className="flex items-center justify-center w-12 h-12 bg-amber-500 dark:bg-amber-600 rounded-xl shadow-md transition-all duration-300 hover:scale-110">
                                        <FileText className="h-6 w-6 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1 space-y-3">
                                    <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100">
                                        Letter of Intent Required
                                    </h3>
                                    <p className="text-amber-800 dark:text-amber-200 leading-relaxed">
                                        Vendors must upload their Letter of
                                        Intent before their account can be
                                        approved for market access. This
                                        document ensures compliance with market
                                        regulations.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Action steps */}
                        <div className="space-y-4">
                            <h4 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                <Upload className="h-5 w-5 text-amber-500" />
                                Next Steps:
                            </h4>
                            <div className="grid gap-3">
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-sm font-bold text-amber-700 dark:text-amber-300">
                                        1
                                    </div>
                                    <span className="text-slate-700 dark:text-slate-300">
                                        Vendor uploads Letter of Intent
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-sm font-bold text-amber-700 dark:text-amber-300">
                                        2
                                    </div>
                                    <span className="text-slate-700 dark:text-slate-300">
                                        Supervisor reviews document
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                                    <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-sm font-bold text-amber-700 dark:text-amber-300">
                                        3
                                    </div>
                                    <span className="text-slate-700 dark:text-slate-300">
                                        Approval can be granted
                                    </span>
                                </div>
                            </div>
                        </div>
                    </DialogDescription>

                    <DialogFooter className="pt-6 border-t border-slate-200 dark:border-slate-700">
                        <Button
                            onClick={() => onOpenChange(false)}
                            className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold px-8 py-3 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
                        >
                            I Understand
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};
