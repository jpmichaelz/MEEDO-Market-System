import { useForm } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    CheckCircle2,
    FileText,
    Info,
    Loader2,
    ShieldAlert,
    Store,
} from 'lucide-react';
import React, { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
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

export interface ActiveStallRentalItem {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    establishment_name?: string;
    section_name?: string;
    monthly_rent: number;
    outstanding_balance: number;
    has_balance: boolean;
    start_date: string;
    end_date: string;
}

interface TerminateContractDialogProps {
    isOpen: boolean;
    onClose: () => void;
    vendorName: string;
    stalls: ActiveStallRentalItem[];
}

export function TerminateContractDialog({
    isOpen,
    onClose,
    vendorName,
    stalls,
}: TerminateContractDialogProps) {
    const [selectedRentalId, setSelectedRentalId] = useState<number | null>(
        stalls.length === 1 ? stalls[0].rental_id : null,
    );
    const [isConfirmingStep, setIsConfirmingStep] = useState(false);

    const selectedStall = stalls.find((s) => s.rental_id === selectedRentalId);

    const { data, setData, patch, processing, reset } = useForm({
        termination_reason: 'voluntary',
        termination_notes: '',
        balance_override: false,
        balance_override_notes: '',
    });

    const handleClose = () => {
        reset();
        setSelectedRentalId(stalls.length === 1 ? stalls[0].rental_id : null);
        setIsConfirmingStep(false);
        onClose();
    };

    const hasSelectedStallBalance = selectedStall
        ? selectedStall.outstanding_balance > 0
        : false;
    const canProceed =
        selectedRentalId !== null &&
        (!hasSelectedStallBalance || data.balance_override) &&
        (!data.balance_override ||
            data.balance_override_notes.trim().length > 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedRentalId || !canProceed) return;

        patch(
            `/market-supervisor/stall-rentals/${selectedRentalId}/terminate`,
            {
                onSuccess: () => {
                    handleClose();
                },
            },
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg p-0 overflow-hidden border shadow-xl rounded-xl">
                {/* ── Professional Header ── */}
                <div className="bg-red-500/10 border-b border-red-500/20 p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-bold text-red-950 dark:text-red-200">
                                End Stall Rental Contract
                            </DialogTitle>
                            <DialogDescription className="text-xs text-red-800/80 dark:text-red-300/80 mt-0.5">
                                Terminate active stall tenancy for{' '}
                                <span className="font-semibold text-red-950 dark:text-red-100">
                                    {vendorName}
                                </span>
                            </DialogDescription>
                        </div>
                    </div>
                    <Badge
                        variant="outline"
                        className="border-red-500/30 text-red-700 dark:text-red-300 bg-red-500/10 text-xs font-semibold px-2.5 py-1"
                    >
                        {stalls.length}{' '}
                        {stalls.length === 1 ? 'Stall' : 'Stalls'}
                    </Badge>
                </div>

                <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                    {!isConfirmingStep ? (
                        <>
                            {/* Stall Selection List */}
                            <div className="space-y-2">
                                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                    <Store className="h-3.5 w-3.5 text-primary" />
                                    Select Stall to Terminate
                                </Label>

                                {stalls.length === 0 ? (
                                    <div className="p-4 border border-dashed rounded-lg text-center text-xs text-muted-foreground bg-muted/20">
                                        No active rentals available.
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {stalls.map((stall) => {
                                            const isSelected =
                                                selectedRentalId ===
                                                stall.rental_id;
                                            return (
                                                <div
                                                    key={stall.rental_id}
                                                    onClick={() =>
                                                        setSelectedRentalId(
                                                            stall.rental_id,
                                                        )
                                                    }
                                                    className={`p-3.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-all ${
                                                        isSelected
                                                            ? 'border-red-500 bg-red-500/10 shadow-sm ring-1 ring-red-500/30'
                                                            : 'border-border bg-card hover:bg-accent/40'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div>
                                                            <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                                                                Stall{' '}
                                                                {
                                                                    stall.stall_number
                                                                }
                                                                {stall.establishment_name && (
                                                                    <span className="text-xs text-muted-foreground font-normal">
                                                                        (
                                                                        {
                                                                            stall.establishment_name
                                                                        }
                                                                        )
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground mt-0.5">
                                                                Rate: ₱
                                                                {Number(
                                                                    stall.monthly_rent,
                                                                ).toLocaleString(
                                                                    'en-US',
                                                                    {
                                                                        minimumFractionDigits: 2,
                                                                    },
                                                                )}{' '}
                                                                / mo
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        {stall.outstanding_balance >
                                                        0 ? (
                                                            <Badge
                                                                variant="destructive"
                                                                className="text-xs font-semibold px-2.5 py-0.5"
                                                            >
                                                                Unpaid: ₱
                                                                {Number(
                                                                    stall.outstanding_balance,
                                                                ).toLocaleString(
                                                                    'en-US',
                                                                    {
                                                                        minimumFractionDigits: 2,
                                                                    },
                                                                )}
                                                            </Badge>
                                                        ) : (
                                                            <Badge
                                                                variant="outline"
                                                                className="border-emerald-500/40 text-emerald-700 bg-emerald-500/10 dark:text-emerald-300 text-xs font-medium px-2.5 py-0.5"
                                                            >
                                                                <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                                                                Clear Balance
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {selectedStall && (
                                <div className="space-y-4 pt-3 border-t border-border">
                                    {/* Reason Selector */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                            <FileText className="h-3.5 w-3.5 text-primary" />
                                            Termination Reason *
                                        </Label>
                                        <Select
                                            value={data.termination_reason}
                                            onValueChange={(val) =>
                                                setData(
                                                    'termination_reason',
                                                    val,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="h-10 text-xs rounded-lg bg-muted/20">
                                                <SelectValue placeholder="Select official reason" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="voluntary">
                                                    Voluntary Surrender
                                                </SelectItem>
                                                <SelectItem value="non_payment">
                                                    Non-Payment of Rent
                                                    (Blacklist)
                                                </SelectItem>
                                                <SelectItem value="violation">
                                                    Market Code Violation
                                                    (Blacklist)
                                                </SelectItem>
                                                <SelectItem value="business_closure">
                                                    Business Closure
                                                </SelectItem>
                                                <SelectItem value="other">
                                                    Other Administrative Reason
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>

                                        {(data.termination_reason ===
                                            'non_payment' ||
                                            data.termination_reason ===
                                                'violation') && (
                                            <div className="p-2.5 rounded-lg border-l-4 border-l-red-500 bg-red-500/10 text-xs text-red-700 dark:text-red-300 flex items-center gap-2 font-medium">
                                                <ShieldAlert className="h-4 w-4 text-red-600 shrink-0" />
                                                <span>
                                                    <strong>
                                                        Blacklist Warning:
                                                    </strong>{' '}
                                                    Vendor will be blocked from
                                                    future stall applications.
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Remarks Field */}
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                            <Info className="h-3.5 w-3.5 text-primary" />
                                            Remarks / Specific Notes
                                        </Label>
                                        <textarea
                                            className="w-full min-h-[65px] p-3 text-xs border rounded-lg bg-muted/20 text-foreground focus:ring-2 focus:ring-red-500/20 focus:border-red-500 focus:outline-none transition-all placeholder:text-muted-foreground/50"
                                            placeholder="Add inspection notes, clearance references, or specific remarks..."
                                            value={data.termination_notes}
                                            onChange={(e) =>
                                                setData(
                                                    'termination_notes',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>

                                    {/* Balance Block Warning & Override */}
                                    {hasSelectedStallBalance && (
                                        <div className="border-l-4 border-l-red-500 bg-red-500/10 rounded-lg p-3.5 space-y-3">
                                            <div className="flex items-center gap-2 font-bold text-xs text-red-950 dark:text-red-200">
                                                <AlertCircle className="h-4 w-4 text-red-600" />
                                                Unpaid Balance: ₱
                                                {Number(
                                                    selectedStall.outstanding_balance,
                                                ).toLocaleString('en-US', {
                                                    minimumFractionDigits: 2,
                                                })}
                                            </div>
                                            <p className="text-xs text-red-800 dark:text-red-300">
                                                Termination is blocked while
                                                balance exists unless supervisor
                                                override is authorized.
                                            </p>

                                            <div className="pt-2 border-t border-red-500/20 flex items-start gap-2">
                                                <Checkbox
                                                    id="balance_override"
                                                    checked={
                                                        data.balance_override
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setData(
                                                            'balance_override',
                                                            Boolean(checked),
                                                        )
                                                    }
                                                    className="mt-0.5 border-red-400"
                                                />
                                                <div className="grid gap-1">
                                                    <label
                                                        htmlFor="balance_override"
                                                        className="text-xs font-bold cursor-pointer text-red-950 dark:text-red-100"
                                                    >
                                                        Authorize Supervisor
                                                        Balance Override
                                                    </label>
                                                    <p className="text-[11px] text-red-800 dark:text-red-300">
                                                        Vendor paid remaining
                                                        balance personally or
                                                        special permission
                                                        granted.
                                                    </p>
                                                </div>
                                            </div>

                                            {data.balance_override && (
                                                <div className="space-y-1 pt-1">
                                                    <Label className="text-xs font-bold text-red-950 dark:text-red-100">
                                                        Justification Note *
                                                    </Label>
                                                    <textarea
                                                        className="w-full min-h-[55px] p-2.5 text-xs border border-red-300 dark:border-red-800 rounded-md bg-background text-foreground focus:outline-none"
                                                        placeholder="Explain override justification (e.g. Paid in cash to supervisor)..."
                                                        value={
                                                            data.balance_override_notes
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                'balance_override_notes',
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    ) : (
                        /* Step 2 Confirmation */
                        <div className="space-y-3">
                            <div className="border-l-4 border-l-amber-500 bg-amber-500/10 rounded-lg p-3.5 space-y-1">
                                <div className="flex items-center gap-2 font-bold text-xs text-amber-950 dark:text-amber-200">
                                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                                    Confirm Action
                                </div>
                                <p className="text-xs text-amber-900/90 dark:text-amber-300">
                                    You are about to terminate the active rental
                                    agreement for{' '}
                                    <strong>
                                        Stall #{selectedStall?.stall_number}
                                    </strong>
                                    . The stall will become{' '}
                                    <strong>Available</strong>.
                                </p>
                            </div>

                            <div className="border rounded-xl p-3.5 bg-muted/20 space-y-2 text-xs">
                                <div className="flex justify-between border-b pb-1.5">
                                    <span className="text-muted-foreground">
                                        Vendor:
                                    </span>
                                    <span className="font-bold">
                                        {vendorName}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b pb-1.5">
                                    <span className="text-muted-foreground">
                                        Stall Number:
                                    </span>
                                    <span className="font-bold">
                                        Stall #{selectedStall?.stall_number}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">
                                        Reason:
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="capitalize font-semibold"
                                    >
                                        {data.termination_reason.replace(
                                            '_',
                                            ' ',
                                        )}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="p-4 border-t bg-muted/20 flex flex-col-reverse sm:flex-row gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={
                            isConfirmingStep
                                ? () => setIsConfirmingStep(false)
                                : handleClose
                        }
                        disabled={processing}
                        className="rounded-lg text-xs h-9 font-semibold"
                    >
                        {isConfirmingStep ? 'Back' : 'Cancel'}
                    </Button>

                    {!isConfirmingStep ? (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setIsConfirmingStep(true)}
                            disabled={!canProceed || !selectedStall}
                            className="rounded-lg text-xs h-9 font-semibold bg-red-600 hover:bg-red-700 shadow-sm"
                        >
                            Next Step
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleSubmit}
                            disabled={processing}
                            className="rounded-lg text-xs h-9 font-semibold bg-red-600 hover:bg-red-700 shadow-sm"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                                    Terminating...
                                </>
                            ) : (
                                'Confirm & End Contract'
                            )}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
