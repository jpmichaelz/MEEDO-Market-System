import { AlertTriangle, Edit } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { StallFormData } from '../../Handler/StallActionsHandler';

interface UpdateConfirmationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    formData: StallFormData;
    originalData: StallFormData;
    isLoading?: boolean;
}

export default function UpdateConfirmation({
    open,
    onOpenChange,
    onConfirm,
    formData,
    originalData,
    isLoading = false,
}: UpdateConfirmationProps) {
    const hasChanges =
        formData.stall_number !== originalData.stall_number ||
        formData.status !== originalData.status ||
        formData.rental_rate !== originalData.rental_rate ||
        formData.section_id !== originalData.section_id;

    const formatCurrency = (amount: number | undefined) => {
        return amount ? `PHP ${amount.toLocaleString()}` : 'PHP 0';
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* Backdrop overlay to darken drawer */}
            {open && <div className="fixed inset-0 bg-black/50 z-[9998]" />}
            <DialogContent className="sm:max-w-[500px] z-[9999]">
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/20">
                            <Edit className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">
                            Update Stall
                        </DialogTitle>
                    </div>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                    >
                        <AlertTriangle className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                </DialogHeader>

                <DialogDescription className="text-sm text-slate-600 dark:text-slate-400">
                    Please review your changes before updating this stall. This
                    action will modify the stall information in the system.
                </DialogDescription>

                {/* Changes Summary Header */}
                {hasChanges && (
                    <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20 p-3">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                You are making{' '}
                                {
                                    Object.entries({
                                        'Stall Number':
                                            formData.stall_number !==
                                            originalData.stall_number,
                                        Status:
                                            formData.status !==
                                            originalData.status,
                                        'Monthly Rate':
                                            formData.rental_rate !==
                                            originalData.rental_rate,
                                        Section:
                                            formData.section_id !==
                                            originalData.section_id,
                                    }).filter(([, changed]) => changed).length
                                }{' '}
                                change
                                {Object.entries({
                                    'Stall Number':
                                        formData.stall_number !==
                                        originalData.stall_number,
                                    Status:
                                        formData.status !== originalData.status,
                                    'Monthly Rate':
                                        formData.rental_rate !==
                                        originalData.rental_rate,
                                    Section:
                                        formData.section_id !==
                                        originalData.section_id,
                                }).filter(([, changed]) => changed).length > 1
                                    ? 's'
                                    : ''}{' '}
                                to this stall.
                            </span>
                        </div>
                    </div>
                )}

                {/* Changes Details */}
                <div className="mt-4 space-y-3">
                    {formData.stall_number !== originalData.stall_number && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                    Stall Number:
                                </span>
                                <div className="text-right">
                                    <span className="text-sm text-slate-500 dark:text-slate-500 line-through">
                                        {originalData.stall_number}
                                    </span>
                                    <span className="ml-2 text-sm font-semibold text-slate-900 dark:text-white">
                                        {formData.stall_number}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.status !== originalData.status && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                    Status:
                                </span>
                                <div className="text-right">
                                    <span className="ml-2 text-sm text-slate-500 dark:text-slate-500 line-through capitalize">
                                        {originalData.status.replace('_', ' ')}
                                    </span>
                                    <span className="ml-2 text-sm font-semibold text-slate-900 dark:text-white capitalize">
                                        {formData.status.replace('_', ' ')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.rental_rate !== originalData.rental_rate && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                    Monthly Rate:
                                </span>
                                <div className="text-right">
                                    <span className="text-sm text-slate-500 dark:text-slate-500 line-through">
                                        {formatCurrency(
                                            originalData.rental_rate,
                                        )}
                                    </span>
                                    <span className="ml-2 text-sm font-semibold text-slate-900 dark:text-white">
                                        {formatCurrency(formData.rental_rate)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.section_id !== originalData.section_id && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 p-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                    Section:
                                </span>
                                <div className="text-right">
                                    <span className="text-sm text-slate-500 dark:text-slate-500 line-through">
                                        {originalData.section_id
                                            ? `Section ${originalData.section_id}`
                                            : 'None'}
                                    </span>
                                    <span className="ml-2 text-sm font-semibold text-slate-900 dark:text-white">
                                        {formData.section_id
                                            ? `Section ${formData.section_id}`
                                            : 'None'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {!hasChanges && (
                        <div className="rounded-lg border border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20 p-3">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-sm text-blue-800 dark:text-blue-200">
                                    No changes detected. The stall data will
                                    remain the same.
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="mt-6">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className="border-slate-200 dark:border-slate-700"
                    >
                        Cancel Changes
                    </Button>
                    <Button
                        onClick={() => {
                            onConfirm();
                            onOpenChange(false);
                        }}
                        disabled={isLoading}
                        className="bg-blue-600 hover:bg-blue-700 focus:ring-blue-600"
                    >
                        {isLoading ? (
                            <>
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                Updating Stall...
                            </>
                        ) : (
                            <>
                                <Edit className="mr-2 h-4 w-4" />
                                Confirm Update
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
