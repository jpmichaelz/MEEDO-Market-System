import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

import type { vendor } from '../type';

interface ReasonRejectionProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
    handleRejectLetter: (vendor: vendor, reason: string) => void;
}

export default function ReasonRejection({
    open,
    onOpenChange,
    vendor,
    handleRejectLetter,
}: ReasonRejectionProps) {
    const [rejectionReason, setRejectionReason] = useState('');

    return (
        <>
            {/* Revision request dialog */}
            <Dialog
                open={open}
                onOpenChange={(open) => {
                    onOpenChange(open);
                    if (!open) setRejectionReason(''); // Reset on close
                }}
            >
                <DialogContent className="max-w-md overflow-hidden p-0 border-none shadow-2xl">
                    {/* Modern Warm Accent Header */}
                    <div className="bg-amber-50/70 dark:bg-amber-950/40 px-6 py-4 border-b border-amber-200/70 dark:border-amber-800/60 flex items-center gap-3">
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-full text-amber-700 dark:text-amber-300">
                            <RotateCcw className="w-5 h-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-slate-100 leading-none">
                                Request LOI Revision
                            </DialogTitle>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                Instruct vendor to submit a corrected Letter of Intent.
                            </p>
                        </div>
                    </div>

                    <div className="p-6 space-y-4">
                        <div className="space-y-2">
                            <div className="flex items-center justify-between ml-1">
                                <Label
                                    htmlFor="rejection-reason"
                                    className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                                >
                                    Revision Instructions <span className="text-amber-500">*</span>
                                </Label>
                                <span className={`text-[11px] font-medium ${
                                    rejectionReason.trim().length < 10
                                         ? 'text-amber-500'
                                        : 'text-emerald-600 dark:text-emerald-400'
                                }`}>
                                    {rejectionReason.trim().length < 10
                                        ? `${rejectionReason.trim().length}/10 chars minimum`
                                        : 'Meets minimum requirement'}
                                </span>
                            </div>
                            <div className="relative group">
                                <textarea
                                    id="rejection-reason"
                                    value={rejectionReason}
                                    onChange={(
                                        e: React.ChangeEvent<HTMLTextAreaElement>,
                                    ) => setRejectionReason(e.target.value)}
                                    placeholder="Explain clearly what needs to be corrected in the Letter of Intent (e.g., missing signature, blurry image, wrong template)..."
                                    className="w-full min-h-[140px] p-4 text-sm bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl transition-all duration-200 
                                 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none resize-none placeholder:text-slate-400"
                                    maxLength={1000}
                                />
                                <div
                                    className={`absolute bottom-3 right-3 text-[10px] font-bold px-2 py-1 rounded-md transition-colors ${
                                        rejectionReason.length > 900
                                            ? 'bg-amber-100 text-amber-700'
                                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                                    }`}
                                >
                                    {rejectionReason.length} / 1000
                                </div>
                            </div>
                        </div>

                        {/* Confirmation Step Notice */}
                        {rejectionReason.trim().length >= 10 && (
                            <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-[11px] text-amber-800 dark:text-amber-300">
                                <strong>Notice:</strong> The vendor will be notified and given access to upload a revised copy of their Letter of Intent. Their profile remains preserved.
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <Button
                                variant="ghost"
                                onClick={() => {
                                    onOpenChange(false);
                                    setRejectionReason('');
                                }}
                                className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium px-5"
                            >
                                Cancel
                            </Button>
                            <Button
                                disabled={rejectionReason.trim().length < 10}
                                onClick={() => {
                                    if (handleRejectLetter && vendor && rejectionReason.trim().length >= 10) {
                                        handleRejectLetter(
                                            vendor,
                                            rejectionReason.trim(),
                                        );
                                        onOpenChange(false);
                                        setRejectionReason('');
                                    }
                                }}
                                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 py-2 rounded-lg shadow-lg shadow-amber-500/20 
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all active:scale-95"
                            >
                                Send Revision Request
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
