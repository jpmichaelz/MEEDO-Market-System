import { AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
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
}

export const PurgeLogsDialog: React.FC<PurgeLogsDialogProps> = ({
    open,
    onOpenChange,
    onSuccess,
}) => {
    const [purgeMonths, setPurgeMonths] = useState('6');
    const [isPurging, setIsPurging] = useState(false);

    const handleConfirmPurge = async () => {
        if (!purgeMonths || isNaN(Number(purgeMonths))) {
            toast.error('Please enter a valid number of months');
            return;
        }

        setIsPurging(true);
        try {
            const token =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') || '';

            const response = await fetch('/activity-logs/clear', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                body: JSON.stringify({ months: Number(purgeMonths) }),
            });

            const data = await response.json();
            if (response.ok) {
                toast.success(data.message || 'Old logs cleared successfully');
                onOpenChange(false);
                onSuccess();
            } else {
                toast.error(data.message || 'Failed to clear logs');
            }
        } catch (err) {
            toast.error('An error occurred while clearing logs');
        } finally {
            setIsPurging(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="h-5 w-5" />
                        <DialogTitle className="text-base font-bold">
                            Purge Historical Activity Logs
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-xs text-slate-500 mt-1">
                        This action permanently removes old activity logs prior
                        to the specified timeframe. This cannot be undone.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-3 space-y-3">
                    <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Retention Window (Keep logs newer than):
                        </Label>
                        <Select
                            value={purgeMonths}
                            onValueChange={setPurgeMonths}
                        >
                            <SelectTrigger className="h-8 text-xs rounded-lg border-slate-200 dark:border-slate-700">
                                <SelectValue placeholder="Select months" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">
                                    Older than 1 month
                                </SelectItem>
                                <SelectItem value="3">
                                    Older than 3 months
                                </SelectItem>
                                <SelectItem value="6">
                                    Older than 6 months (Recommended)
                                </SelectItem>
                                <SelectItem value="12">
                                    Older than 1 year (12 months)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 text-xs rounded-lg"
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        disabled={isPurging}
                        onClick={handleConfirmPurge}
                        className="h-8 text-xs rounded-lg font-semibold"
                    >
                        {isPurging ? 'Purging...' : 'Confirm Purge'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
