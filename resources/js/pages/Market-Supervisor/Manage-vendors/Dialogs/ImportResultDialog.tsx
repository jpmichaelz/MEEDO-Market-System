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
import { LoadingStateOverlay } from '@/components/ui/loading';
import { router } from '@inertiajs/react';
import {
    AlertCircle,
    Check,
    FileSpreadsheet,
    Layers,
    UserCheck,
    UserX,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

export interface SuccessfulRecord {
    row: number;
    name: string;
    email: string;
    stall: string;
}

export interface FailedRecord {
    row: number;
    name: string;
    email: string;
    stall: string;
    reason: string;
}

export interface ImportResultData {
    total_processed: number;
    successful_count: number;
    failed_count: number;
    successful_records: SuccessfulRecord[];
    failed_records: FailedRecord[];
}

interface ImportResultDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    result: ImportResultData | null;
    onConfirmSuccess?: () => void;
}

export default function ImportResultDialog({
    open,
    onOpenChange,
    result,
    onConfirmSuccess,
}: ImportResultDialogProps) {
    const [activeTab, setActiveTab] = useState<'successful' | 'failed'>(() =>
        (result?.successful_count ?? 0) > 0 ? 'successful' : 'failed',
    );
    const [isConfirming, setIsConfirming] = useState(false);

    if (!result) return null;

    const canConfirm = result.successful_count > 0;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <LoadingStateOverlay
                isLoading={isConfirming}
                message="Importing vendors..."
            >
                <DialogContent className="flex h-[520px] flex-col gap-0 overflow-hidden border-none bg-white p-0 shadow-2xl ring-1 ring-black/5 sm:max-w-[640px] dark:bg-[#161B22] dark:ring-white/5">
                    {/* Header */}
                    <DialogHeader className="shrink-0 space-y-0 border-b border-slate-200 px-4 py-3 text-left dark:border-slate-800">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 text-white">
                                    <FileSpreadsheet className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                    <DialogTitle className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                                        Validation Results
                                    </DialogTitle>
                                    <DialogDescription className="text-xs text-slate-500">
                                        Review rows before confirming import
                                    </DialogDescription>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className="shrink-0 px-2 py-0.5 text-xs font-semibold"
                            >
                                <Layers className="mr-1 inline h-3 w-3 text-blue-500" />
                                {result.total_processed} processed
                            </Badge>
                        </div>
                    </DialogHeader>

                    {/* Stats tabs */}
                    <div className="grid shrink-0 grid-cols-2 gap-2 px-4 pt-3">
                        <button
                            type="button"
                            onClick={() => setActiveTab('successful')}
                            className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
                                activeTab === 'successful'
                                    ? 'border-emerald-500/40 bg-emerald-500/10 ring-1 ring-emerald-500/20'
                                    : 'border-slate-200 bg-slate-50 hover:border-emerald-500/30 dark:border-slate-800 dark:bg-slate-800/50'
                            }`}
                        >
                            <div>
                                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                                    <UserCheck className="h-3 w-3" />
                                    Successful
                                </p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                    {result.successful_count}
                                </p>
                            </div>
                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500 text-white">
                                <Check className="h-3.5 w-3.5 stroke-3" />
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('failed')}
                            className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
                                activeTab === 'failed'
                                    ? 'border-rose-500/40 bg-rose-500/10 ring-1 ring-rose-500/20'
                                    : 'border-slate-200 bg-slate-50 hover:border-rose-500/30 dark:border-slate-800 dark:bg-slate-800/50'
                            }`}
                        >
                            <div>
                                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-rose-600 dark:text-rose-400">
                                    <UserX className="h-3 w-3" />
                                    Failed
                                </p>
                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                    {result.failed_count}
                                </p>
                            </div>
                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-500 text-white">
                                <XCircle className="h-3.5 w-3.5" />
                            </div>
                        </button>
                    </div>

                    {/* Scrollable table area — fills remaining height */}
                    <div className="flex min-h-0 flex-1 flex-col px-4 pt-2 pb-1">
                        <p className="mb-1.5 flex shrink-0 items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {activeTab === 'successful' ? (
                                <>
                                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                                    Successful records (
                                    {result.successful_count})
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                                    Failed records ({result.failed_count})
                                </>
                            )}
                        </p>

                        <div className="min-h-0 flex-1 overflow-y-auto rounded-md border border-slate-200 dark:border-slate-800">
                            {activeTab === 'successful' ? (
                                result.successful_records.length === 0 ? (
                                    <EmptyState message="No successful records found." />
                                ) : (
                                    <SuccessfulTable
                                        records={result.successful_records}
                                    />
                                )
                            ) : result.failed_records.length === 0 ? (
                                <EmptyState message="No failed records found." />
                            ) : (
                                <FailedTable records={result.failed_records} />
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <DialogFooter className="shrink-0 flex-col gap-2 border-t border-slate-200 px-4 py-3 sm:flex-col dark:border-slate-800">
                        {!canConfirm && (
                            <p className="text-center text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                No valid records to import. Fix the file and
                                validate again.
                            </p>
                        )}
                        <div className="flex w-full gap-2">
                            <Button
                                variant="ghost"
                                onClick={() => onOpenChange(false)}
                                disabled={isConfirming}
                                className="h-9 flex-1 rounded-lg text-sm font-semibold"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    setIsConfirming(true);
                                    router.post(
                                        route(
                                            'market-supervisor.walk-in.confirm',
                                        ),
                                        {},
                                        {
                                            onSuccess: (page) => {
                                                const message =
                                                    (
                                                        page.props.flash as {
                                                            success?: string;
                                                        }
                                                    )?.success ??
                                                    (
                                                        page.flash as {
                                                            success?: string;
                                                        }
                                                    )?.success;
                                                toast.success(
                                                    message ??
                                                        'Walk-in vendors imported successfully.',
                                                );
                                                onOpenChange(false);
                                                onConfirmSuccess?.();
                                            },
                                            onError: () =>
                                                toast.error(
                                                    'Failed to confirm import.',
                                                ),
                                            onFinish: () =>
                                                setIsConfirming(false),
                                        },
                                    );
                                }}
                                disabled={!canConfirm || isConfirming}
                                className="h-9 flex-[1.5] rounded-lg text-sm font-bold"
                            >
                                {isConfirming
                                    ? 'Importing...'
                                    : `Confirm Import (${result.successful_count})`}
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </LoadingStateOverlay>
        </Dialog>
    );
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex h-full flex-col items-center justify-center py-8 text-center text-slate-500">
            <p className="text-xs font-medium">{message}</p>
        </div>
    );
}

function SuccessfulTable({ records }: { records: SuccessfulRecord[] }) {
    return (
        <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/90">
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800">
                    <th className="px-2.5 py-2">Row</th>
                    <th className="px-2.5 py-2">Name</th>
                    <th className="px-2.5 py-2">Email</th>
                    <th className="px-2.5 py-2">Stall</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {records.map((rec, i) => (
                    <tr
                        key={i}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/30"
                    >
                        <td className="px-2.5 py-1.5 font-medium text-slate-500">
                            #{rec.row}
                        </td>
                        <td className="px-2.5 py-1.5 font-semibold text-slate-900 dark:text-white">
                            {rec.name}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-600 dark:text-slate-300">
                            {rec.email}
                        </td>
                        <td className="px-2.5 py-1.5">
                            <Badge
                                variant={
                                    rec.stall === 'None' ||
                                    rec.stall === 'None Assigned'
                                        ? 'secondary'
                                        : 'default'
                                }
                                className="px-1.5 py-0 text-[10px] font-semibold"
                            >
                                {rec.stall === 'None'
                                    ? 'None Assigned'
                                    : rec.stall}
                            </Badge>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function FailedTable({ records }: { records: FailedRecord[] }) {
    return (
        <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800/90">
                <tr className="border-b border-slate-200 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800">
                    <th className="px-2.5 py-2">Row</th>
                    <th className="px-2.5 py-2">Vendor</th>
                    <th className="px-2.5 py-2">Stall</th>
                    <th className="px-2.5 py-2">Reason</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {records.map((rec, i) => (
                    <tr
                        key={i}
                        className="hover:bg-rose-50/50 dark:hover:bg-rose-950/20"
                    >
                        <td className="px-2.5 py-1.5 font-medium text-rose-500">
                            #{rec.row}
                        </td>
                        <td className="px-2.5 py-1.5">
                            <div className="font-semibold text-slate-900 dark:text-white">
                                {rec.name}
                            </div>
                            <div className="text-[10px] text-slate-500">
                                {rec.email}
                            </div>
                        </td>
                        <td className="px-2.5 py-1.5 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                            {rec.stall}
                        </td>
                        <td className="px-2.5 py-1.5">
                            <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[10px] font-medium leading-tight text-rose-700 dark:border-rose-800/80 dark:bg-rose-950/50 dark:text-rose-300">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                {rec.reason}
                            </span>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
