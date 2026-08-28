import { motion, AnimatePresence } from 'framer-motion';
import {
    AlertTriangle,
    Calendar,
    Loader2,
    MapPin,
    Trash2,
    X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import type { Application } from '../../types';

interface DeleteConfirmationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    application?: Application | null;
    applicationNumber?: string;
    stallNumber?: string;
    stallLocation?: string;
    monthlyRent?: number;
    applicationDate?: string;
    status?: string;
    isLoading?: boolean;
}

export default function DeleteConfirmation({
    open,
    onOpenChange,
    onConfirm,
    application,
    applicationNumber,
    stallNumber,
    stallLocation,
    monthlyRent,
    applicationDate,
    status,
    isLoading = false,
}: DeleteConfirmationProps) {
    // Resolve values from direct props or application object
    const appNum = application?.applicationNumber || applicationNumber || '';
    const sNum = application?.stallNumber || stallNumber || '';
    const sLocation = application?.stallLocation || stallLocation || '';
    const rent = application?.monthlyRent ?? monthlyRent;
    const date = application?.applicationDate || applicationDate || '';
    const appStatus = application?.status || status || '';

    const handleClose = () => {
        if (!isLoading) {
            onOpenChange(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen && !isLoading) {
                    onOpenChange(false);
                }
            }}
        >
            <DialogContent
                className="sm:max-w-[460px] p-0 overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-slate-950 gap-0"
                aria-describedby="delete-dialog-description"
            >
                {/* Top Accent Gradient Bar */}
                <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-rose-500 to-amber-500" />

                {/* Animated Indeterminate Progress Bar during Loading */}
                <AnimatePresence>
                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 3 }}
                            exit={{ opacity: 0, height: 0 }}
                            className="relative w-full overflow-hidden bg-rose-100 dark:bg-rose-950/40"
                        >
                            <motion.div
                                className="h-full bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 w-1/3 rounded-full"
                                animate={{
                                    x: ['-100%', '300%'],
                                }}
                                transition={{
                                    repeat: Infinity,
                                    duration: 1.2,
                                    ease: 'easeInOut',
                                }}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="p-5 sm:p-6 space-y-5">
                    {/* Header */}
                    <DialogHeader className="space-y-3 text-left">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3.5">
                                <div
                                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-xs transition-colors duration-300 ${
                                        isLoading
                                            ? 'bg-rose-100/80 border-rose-300/80 text-rose-600 dark:bg-rose-950/70 dark:border-rose-800 dark:text-rose-400'
                                            : 'bg-rose-50 border-rose-200/70 text-rose-600 dark:bg-rose-950/50 dark:border-rose-900/50 dark:text-rose-400'
                                    }`}
                                >
                                    {isLoading ? (
                                        <Loader2 className="h-6 w-6 animate-spin text-rose-600 dark:text-rose-400" />
                                    ) : (
                                        <Trash2 className="h-6 w-6" />
                                    )}
                                </div>
                                <div>
                                    <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                        Delete Rental Application
                                    </DialogTitle>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
                                        Confirm permanent application removal
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isLoading}
                                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors disabled:pointer-events-none disabled:opacity-40"
                                aria-label="Close dialog"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <DialogDescription
                            id="delete-dialog-description"
                            className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1"
                        >
                            Are you sure you want to delete this rental application?
                            This action is permanent and cannot be undone.
                        </DialogDescription>
                    </DialogHeader>

                    {/* Application Details Summary Card */}
                    <div
                        className={`rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/60 p-3.5 sm:p-4 space-y-3 transition-opacity duration-200 ${
                            isLoading ? 'opacity-60' : 'opacity-100'
                        }`}
                    >
                        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
                            <div>
                                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
                                    Target Stall
                                </span>
                                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mt-0.5">
                                    <span>Stall {sNum || 'N/A'}</span>
                                </div>
                            </div>
                            {appNum && (
                                <span className="inline-flex items-center font-mono text-xs font-semibold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-2xs">
                                    #{appNum}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                            {sLocation && (
                                <div className="col-span-2 flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate">{sLocation}</span>
                                </div>
                            )}

                            {date && (
                                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                    <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate font-mono">{date}</span>
                                </div>
                            )}

                            {rent !== undefined && (
                                <div className="flex items-center justify-end font-mono font-bold text-slate-900 dark:text-slate-100">
                                    <span>₱{rent.toLocaleString()} / mo</span>
                                </div>
                            )}
                        </div>

                        {appStatus && (
                            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">
                                    Current Status
                                </span>
                                <span className="capitalize font-semibold text-slate-700 dark:text-slate-300">
                                    {appStatus.replace('_', ' ')}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Warning Notice Box */}
                    <div className="rounded-xl border border-rose-200/70 dark:border-rose-900/40 bg-rose-50/70 dark:bg-rose-950/20 p-3 sm:p-3.5 flex items-start gap-2.5 text-rose-800 dark:text-rose-300">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                        <p className="text-xs leading-relaxed">
                            Deleting this application will withdraw your submission from the queue. If you change your mind later, you will need to re-submit.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <DialogFooter className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isLoading}
                            className="w-full sm:w-auto h-9 sm:h-10 px-4 text-xs sm:text-sm font-semibold border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all"
                        >
                            Cancel
                        </Button>
                        <motion.div
                            whileHover={isLoading ? {} : { scale: 1.01 }}
                            whileTap={isLoading ? {} : { scale: 0.98 }}
                            className="w-full sm:w-auto"
                        >
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={onConfirm}
                                disabled={isLoading}
                                className="w-full sm:w-auto h-9 sm:h-10 px-5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold text-xs sm:text-sm shadow-sm shadow-red-500/20 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-80"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                                        <span>Deleting Application...</span>
                                    </>
                                ) : (
                                    <>
                                        <Trash2 className="h-4 w-4 shrink-0" />
                                        <span>Delete Application</span>
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
