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
            {/* Rejection reason dialog */}
            <Dialog
                open={open}
                onOpenChange={(open) => {
                    onOpenChange(open);
                    if (!open) setRejectionReason(''); // Reset on close
                }}
            >
                <DialogContent className="max-w-md overflow-hidden p-0 border-none shadow-2xl">
                    {/* Modern Accent Header */}
                    <div className="bg-red-50/50 px-6 py-4 border-b border-red-100 flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-full text-red-600">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-slate-900 leading-none">
                                Reject Letter
                            </DialogTitle>
                            <p className="text-xs text-slate-500 mt-1">
                                This action will notify the vendor and remove
                                the document.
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
                                    Rejection Reason <span className="text-red-500">*</span>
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
                                    placeholder="Explain clearly why this Letter of Intent was rejected (minimum 10 characters required)..."
                                    className="w-full min-h-[140px] p-4 text-sm bg-slate-50 border border-slate-200 rounded-xl transition-all duration-200 
                                 focus:bg-white focus:ring-4 focus:ring-red-500/10 focus:border-red-500 outline-none resize-none placeholder:text-slate-400"
                                    maxLength={1000}
                                />
                                <div
                                    className={`absolute bottom-3 right-3 text-[10px] font-bold px-2 py-1 rounded-md transition-colors ${
                                        rejectionReason.length > 900
                                            ? 'bg-red-100 text-red-600'
                                            : 'bg-slate-200 text-slate-500'
                                    }`}
                                >
                                    {rejectionReason.length} / 1000
                                </div>
                            </div>
                        </div>

                        {/* Confirmation Step Notice */}
                        {rejectionReason.trim().length >= 10 && (
                            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-[11px] text-red-700 dark:text-red-300">
                                <strong>Warning:</strong> Rejection will officially notify the vendor and remove the LOI document from consideration.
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
                                className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 font-medium px-5"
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
                                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-2 rounded-lg shadow-lg shadow-red-500/20 
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all active:scale-95"
                            >
                                Confirm Rejection
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
