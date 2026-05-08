import { AlertTriangle, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface DeleteConfirmationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    applicationNumber: string;
    stallNumber: string;
    isLoading?: boolean;
}

export default function DeleteConfirmation({
    open,
    onOpenChange,
    onConfirm,
    applicationNumber,
    stallNumber,
    isLoading = false,
}: DeleteConfirmationProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
                            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                        </div>
                        <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">
                            Delete Application
                        </DialogTitle>
                    </div>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                    >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                    </button>
                </DialogHeader>

                <DialogDescription className="text-sm text-slate-600 dark:text-slate-400">
                    Are you sure you want to delete this rental application?
                    This action cannot be undone.
                </DialogDescription>

                <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4">
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Application #:
                            </span>
                            <span className="text-sm font-mono text-slate-900 dark:text-white">
                                #{applicationNumber}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Stall:
                            </span>
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                {stallNumber}
                            </span>
                        </div>
                    </div>
                </div>

                <DialogFooter className="mt-6">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isLoading}
                        className="border-slate-200 dark:border-slate-700"
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                    >
                        {isLoading ? (
                            <>
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                Deleting...
                            </>
                        ) : (
                            <>
                                <AlertTriangle className="mr-2 h-4 w-4" />
                                Delete Application
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
