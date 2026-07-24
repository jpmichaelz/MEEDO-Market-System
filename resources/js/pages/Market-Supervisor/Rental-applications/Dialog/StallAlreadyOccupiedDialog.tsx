import {
    AlertTriangle,
    ArrowLeftRight,
    ShieldAlert,
    Store,
    UserX,
} from 'lucide-react';
import React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { RentalApplication } from '../types';

interface StallAlreadyOccupiedDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
}

const RESOLUTION_OPTIONS = [
    {
        icon: ArrowLeftRight,
        title: 'Select a different stall',
        description: 'Assign the vendor to an available stall instead',
        color: 'text-blue-600 bg-blue-50 border-blue-200 dark:bg-blue-950/50 dark:border-blue-900 dark:text-blue-400',
    },
    {
        icon: UserX,
        title: "Revoke current vendor's access",
        description: 'Remove the existing occupant before assigning',
        color: 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/50 dark:border-amber-900 dark:text-amber-400',
    },
    {
        icon: ShieldAlert,
        title: 'Request admin approval',
        description: 'Contact an administrator for a special override',
        color: 'text-purple-600 bg-purple-50 border-purple-200 dark:bg-purple-950/50 dark:border-purple-900 dark:text-purple-400',
    },
];

export const StallAlreadyOccupiedDialog: React.FC<
    StallAlreadyOccupiedDialogProps
> = ({ open, onOpenChange, application }) => {
    if (!application) return null;

    const stallNumber = application.stall?.stall_number || 'N/A';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 border border-red-200 dark:bg-red-950/60 dark:border-red-900 dark:text-red-400">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl text-red-600 dark:text-red-400">
                                Stall Already Occupied
                            </DialogTitle>
                            <DialogDescription className="text-xs">
                                Cannot approve application for an occupied stall
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-4 pt-1">
                    {/* Occupied Stall Badge Box */}
                    <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50/70 p-3.5 dark:border-red-950 dark:bg-red-950/40">
                        <div className="flex items-center gap-3">
                            <Store className="h-5 w-5 text-red-600 dark:text-red-400" />
                            <div>
                                <p className="text-xs font-medium text-muted-foreground">
                                    Requested Stall
                                </p>
                                <p className="text-base font-bold text-foreground">
                                    Stall {stallNumber}
                                </p>
                            </div>
                        </div>
                        <Badge
                            variant="outline"
                            className="border-red-300 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300 font-semibold"
                        >
                            Occupied
                        </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        To proceed with this application, choose one of the
                        following recommended resolution actions:
                    </p>

                    {/* Resolution Options List */}
                    <div className="space-y-2.5">
                        {RESOLUTION_OPTIONS.map((opt, index) => {
                            const IconComponent = opt.icon;
                            return (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 rounded-xl border border-border/80 bg-card p-3 shadow-xs hover:border-border transition-colors"
                                >
                                    <div
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${opt.color}`}
                                    >
                                        <IconComponent className="h-4 w-4" />
                                    </div>
                                    <div className="space-y-0.5">
                                        <h4 className="text-xs font-semibold text-foreground">
                                            {opt.title}
                                        </h4>
                                        <p className="text-[11px] text-muted-foreground">
                                            {opt.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <DialogFooter className="pt-2">
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="w-full font-medium"
                    >
                        Got it
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
