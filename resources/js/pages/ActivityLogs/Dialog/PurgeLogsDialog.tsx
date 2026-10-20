import {
    AlertTriangle,
    Calendar,
    Clock,
    Flame,
    Loader2,
    ShieldAlert,
    Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface PurgeLogsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
    title?: string;
}

export const PurgeLogsDialog: React.FC<PurgeLogsDialogProps> = ({
    open,
    onOpenChange,
    onSuccess,
    title = 'Purge Activity & Archive Logs',
}) => {
    const [purgeType, setPurgeType] = useState<'timeframe' | 'all'>('timeframe');
    const [timeframeOption, setTimeframeOption] = useState('6_months');
    const [isPurging, setIsPurging] = useState(false);
    const [understood, setUnderstood] = useState(false);
    const [purgeConfirmText, setPurgeConfirmText] = useState('');

    const handleConfirmPurge = async () => {
        setIsPurging(true);
        try {
            const token =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') || '';

            let payload: Record<string, any> = {};

            if (purgeType === 'all') {
                payload = { all: true, scope: 'all' };
            } else {
                if (timeframeOption === '7_days') {
                    payload = { days: 7 };
                } else if (timeframeOption === '30_days' || timeframeOption === '1_month') {
                    payload = { months: 1 };
                } else if (timeframeOption === '3_months') {
                    payload = { months: 3 };
                } else if (timeframeOption === '6_months') {
                    payload = { months: 6 };
                } else if (timeframeOption === '12_months') {
                    payload = { months: 12 };
                } else {
                    payload = { months: 6 };
                }
            }

            const response = await fetch('/activity-logs/clear', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            if (response.ok) {
                toast.success(
                    data.message || 'Log records deleted permanently',
                );
                onOpenChange(false);
                setUnderstood(false);
                onSuccess();
            } else {
                toast.error(data.error || data.message || 'Failed to purge logs');
            }
        } catch {
            toast.error('A network error occurred while deleting logs');
        } finally {
            setIsPurging(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] sm:max-w-md bg-white dark:bg-[#111622] border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 sm:p-6 overflow-hidden">
                <DialogHeader className="space-y-1.5">
                    <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400">
                        <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 flex-shrink-0">
                            <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                                {title}
                            </DialogTitle>
                            <DialogDescription className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                                Permanent and irrecoverable data deletion
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="py-2 sm:py-3 space-y-3 sm:space-y-4">
                    {/* Scope Selector Tabs */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={() => setPurgeType('timeframe')}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                purgeType === 'timeframe'
                                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                            }`}
                        >
                            <Calendar className="w-3.5 h-3.5" />
                            By Retention Age
                        </button>
                        <button
                            type="button"
                            onClick={() => setPurgeType('all')}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                purgeType === 'all'
                                    ? 'bg-rose-600 text-white shadow-2xs'
                                    : 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                            }`}
                        >
                            <Flame className="w-3.5 h-3.5" />
                            Clear All Logs
                        </button>
                    </div>

                    {/* Warning Callout Box */}
                    <div
                        className={`p-3 rounded-xl border text-xs leading-relaxed transition-colors ${
                            purgeType === 'all'
                                ? 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
                                : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                        }`}
                    >
                        <div className="flex gap-2">
                            <AlertTriangle
                                className={`h-4 w-4 flex-shrink-0 mt-0.5 ${
                                    purgeType === 'all'
                                        ? 'text-rose-600 dark:text-rose-400'
                                        : 'text-amber-600 dark:text-amber-400'
                                }`}
                            />
                            <div>
                                <span className="font-bold">
                                    {purgeType === 'all'
                                        ? 'Permanent Wipeout:'
                                        : 'Irreversible Deletion:'}
                                </span>{' '}
                                {purgeType === 'all'
                                    ? 'All activity logs and audit records will be completely erased from the database forever.'
                                    : 'Log records older than the selected retention threshold will be permanently deleted from the database.'}
                            </div>
                        </div>
                    </div>

                    {/* Retention Window Select if timeframe mode */}
                    {purgeType === 'timeframe' && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                Retention Threshold (Delete logs older than):
                            </Label>
                            <Select
                                value={timeframeOption}
                                onValueChange={setTimeframeOption}
                            >
                                <SelectTrigger className="h-9 text-xs rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700">
                                    <SelectValue placeholder="Select retention period" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="7_days">
                                        Older than 7 days (Keep last 7 days)
                                    </SelectItem>
                                    <SelectItem value="1_month">
                                        Older than 1 month (Keep last 30 days)
                                    </SelectItem>
                                    <SelectItem value="3_months">
                                        Older than 3 months (Keep last 90 days)
                                    </SelectItem>
                                    <SelectItem value="6_months">
                                        Older than 6 months (Standard retention)
                                    </SelectItem>
                                    <SelectItem value="12_months">
                                        Older than 1 year (12 months compliance)
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Confirmation Checkbox */}
                    <div className="flex items-start space-x-2.5 pt-1">
                        <Checkbox
                            id="understood-purge"
                            checked={understood}
                            onCheckedChange={(c) => setUnderstood(Boolean(c))}
                            className="mt-0.5"
                        />
                        <label
                            htmlFor="understood-purge"
                            className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none leading-snug"
                        >
                            I confirm that I understand this deletion is permanent and cannot be undone under any circumstances.
                        </label>
                    </div>

                    {/* Typed Confirmation for Complete Purge */}
                    {purgeType === 'all' && (
                        <div className="space-y-1.5 pt-1">
                            <label
                                htmlFor="purge-confirm-input"
                                className="block text-[11px] font-semibold text-rose-700 dark:text-rose-400"
                            >
                                Type <span className="font-mono font-bold text-rose-600">PURGE</span> to confirm all logs deletion:
                            </label>
                            <Input
                                id="purge-confirm-input"
                                type="text"
                                value={purgeConfirmText}
                                onChange={(e) => setPurgeConfirmText(e.target.value)}
                                placeholder="PURGE"
                                className="h-8 text-xs font-mono border-rose-300 dark:border-rose-800 focus-visible:ring-rose-500/20"
                            />
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            onOpenChange(false);
                            setPurgeConfirmText('');
                        }}
                        className="w-full sm:w-auto h-8 sm:h-9 text-xs font-semibold rounded-xl border-slate-200 dark:border-slate-700 cursor-pointer order-2 sm:order-1"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={
                            isPurging ||
                            !understood ||
                            (purgeType === 'all' && purgeConfirmText.trim() !== 'PURGE')
                        }
                        onClick={() => {
                            handleConfirmPurge();
                            setPurgeConfirmText('');
                        }}
                        className="w-full sm:w-auto h-8 sm:h-9 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs disabled:opacity-50 order-1 sm:order-2"
                    >
                        {isPurging ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                                Deleting Records...
                            </>
                        ) : (
                            <>
                                <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                                {purgeType === 'all'
                                    ? 'Permanently Delete All Logs'
                                    : 'Confirm & Delete'}
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
