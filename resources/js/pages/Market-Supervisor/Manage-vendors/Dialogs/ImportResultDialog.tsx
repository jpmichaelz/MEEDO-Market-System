import { router } from '@inertiajs/react';
import {
    AlertCircle,
    Check,
    CheckCircle2,
    FileSpreadsheet,
    Layers,
    MailX,
    PartyPopper,
    Store,
    UserCheck,
    UserX,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
                message="Creating vendor accounts and setting up stall reservations..."
            >
                <DialogContent className="flex h-[560px] flex-col gap-0 overflow-hidden border-none bg-white p-0 shadow-2xl ring-1 ring-black/5 sm:max-w-[680px] dark:bg-[#111827] dark:ring-white/10">
                    {/* Header */}
                    <DialogHeader className="shrink-0 space-y-0 border-b border-slate-200/80 bg-slate-50/50 px-6 py-4 text-left dark:border-slate-800/80 dark:bg-slate-900/50">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
                                    <FileSpreadsheet className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <DialogTitle className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
                                        Validation Results
                                    </DialogTitle>
                                    <DialogDescription className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        Review vendor records before executing system import
                                    </DialogDescription>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className="shrink-0 border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400"
                            >
                                <Layers className="mr-1.5 inline h-3.5 w-3.5" />
                                {result.total_processed} Total Processed
                            </Badge>
                        </div>
                    </DialogHeader>

                    {/* Interactive Stat Cards Tabs */}
                    <div className="grid shrink-0 grid-cols-2 gap-3 px-6 pt-4">
                        <button
                            type="button"
                            onClick={() => setActiveTab('successful')}
                            className={`group flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition-all duration-200 ${
                                activeTab === 'successful'
                                    ? 'border-emerald-500/40 bg-emerald-500/10 ring-2 ring-emerald-500/20 shadow-md shadow-emerald-500/5'
                                    : 'border-slate-200 bg-slate-50/60 hover:border-emerald-500/30 hover:bg-emerald-500/5 dark:border-slate-800 dark:bg-slate-900/40'
                            }`}
                        >
                            <div className="text-left">
                                <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                    <UserCheck className="h-3.5 w-3.5" />
                                    Valid Records
                                </p>
                                <p className="mt-0.5 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                                    {result.successful_count}
                                </p>
                            </div>
                            <div className={`flex h-9 w-9 items-center justify-center rounded-xl font-bold transition-all ${
                                activeTab === 'successful'
                                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                                    : 'bg-emerald-500/15 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'
                            }`}>
                                <Check className="h-4 w-4 stroke-[3]" />
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('failed')}
                            className={`group flex cursor-pointer items-center justify-between rounded-2xl border p-3.5 transition-all duration-200 ${
                                activeTab === 'failed'
                                    ? 'border-rose-500/40 bg-rose-500/10 ring-2 ring-rose-500/20 shadow-md shadow-rose-500/5'
                                    : 'border-slate-200 bg-slate-50/60 hover:border-rose-500/30 hover:bg-rose-500/5 dark:border-slate-800 dark:bg-slate-900/40'
                            }`}
                        >
                            <div className="text-left">
                                <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                    <UserX className="h-3.5 w-3.5" />
                                    Invalid Records
                                </p>
                                <p className="mt-0.5 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                                    {result.failed_count}
                                </p>
                            </div>
                            <div className={`flex h-9 w-9 items-center justify-center rounded-xl font-bold transition-all ${
                                activeTab === 'failed'
                                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                                    : 'bg-rose-500/15 text-rose-600 group-hover:bg-rose-600 group-hover:text-white'
                            }`}>
                                <XCircle className="h-4 w-4" />
                            </div>
                        </button>
                    </div>

                    {/* Table Container */}
                    <div className="flex min-h-0 flex-1 flex-col px-6 pt-3 pb-2">
                        <div className="mb-2 flex shrink-0 items-center justify-between">
                            <p className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-200">
                                {activeTab === 'successful' ? (
                                    <>
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                        Ready for Import ({result.successful_count})
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle className="h-4 w-4 text-rose-500" />
                                        Validation Errors ({result.failed_count})
                                    </>
                                )}
                            </p>
                            <span className="text-[11px] font-semibold text-slate-400">
                                {activeTab === 'successful'
                                    ? 'Will be created as pending accounts'
                                    : 'Will be skipped during import'}
                            </span>
                        </div>

                        <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-slate-200/90 shadow-inner dark:border-slate-800">
                            {activeTab === 'successful' ? (
                                result.successful_records.length === 0 ? (
                                    <EmptyState
                                        type="successful"
                                        message="No valid records found in spreadsheet."
                                    />
                                ) : (
                                    <SuccessfulTable records={result.successful_records} />
                                )
                            ) : result.failed_records.length === 0 ? (
                                <EmptyState
                                    type="failed"
                                    message="Great news! No invalid records were found."
                                />
                            ) : (
                                <FailedTable records={result.failed_records} />
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <DialogFooter className="shrink-0 flex-col gap-2 border-t border-slate-200/80 bg-slate-50/50 px-6 py-3.5 sm:flex-col dark:border-slate-800/80 dark:bg-slate-900/50">
                        {!canConfirm && (
                            <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/10 p-2 text-center text-xs font-bold text-amber-700 dark:text-amber-400">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                No valid records available to import. Please fix errors in your file and try again.
                            </div>
                        )}
                        <div className="flex w-full gap-3">
                            <Button
                                variant="ghost"
                                onClick={() => onOpenChange(false)}
                                disabled={isConfirming}
                                className="h-11 flex-1 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    setIsConfirming(true);
                                    router.post(
                                        route('market-supervisor.walk-in.confirm'),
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
                                                toast.error('Failed to confirm import.'),
                                            onFinish: () =>
                                                setIsConfirming(false),
                                        },
                                    );
                                }}
                                disabled={!canConfirm || isConfirming}
                                className="h-11 flex-[1.5] rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-xs font-black text-white shadow-xl shadow-emerald-500/25 transition-all hover:scale-[1.02] hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                            >
                                {isConfirming
                                    ? 'Processing Import...'
                                    : `Confirm & Import (${result.successful_count} Vendors)`}
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </LoadingStateOverlay>
        </Dialog>
    );
}

function EmptyState({ type, message }: { type: 'successful' | 'failed'; message: string }) {
    return (
        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            {type === 'failed' ? (
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20">
                    <PartyPopper className="h-7 w-7" />
                </div>
            ) : (
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <UserX className="h-7 w-7" />
                </div>
            )}
            <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                {type === 'failed' ? 'All Rows Passed!' : 'No Valid Rows'}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">{message}</p>
        </div>
    );
}

function SuccessfulTable({ records }: { records: SuccessfulRecord[] }) {
    return (
        <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-100/90 backdrop-blur-xs dark:bg-slate-800/90">
                <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:border-slate-800">
                    <th className="px-3.5 py-2.5">Row</th>
                    <th className="px-3.5 py-2.5">Vendor Name</th>
                    <th className="px-3.5 py-2.5">Email Address</th>
                    <th className="px-3.5 py-2.5">Stall Allocation</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {records.map((rec, i) => {
                    const initials = rec.name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                    return (
                        <tr
                            key={i}
                            className="transition-colors hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10"
                        >
                            <td className="px-3.5 py-2.5">
                                <span className="rounded-md bg-slate-200/60 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                    #{rec.row}
                                </span>
                            </td>
                            <td className="px-3.5 py-2.5">
                                <div className="flex items-center gap-2.5">
                                    <Avatar className="h-7 w-7 border border-emerald-500/20 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                        <AvatarFallback className="text-[10px] font-black">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="font-extrabold text-slate-900 dark:text-white">
                                        {rec.name}
                                    </span>
                                </div>
                            </td>
                            <td className="px-3.5 py-2.5 font-semibold text-slate-600 dark:text-slate-300">
                                {rec.email}
                            </td>
                            <td className="px-3.5 py-2.5">
                                <Badge
                                    className={`px-2 py-0.5 text-[10px] font-black tracking-tight ${
                                        rec.stall === 'None' || rec.stall === 'None Assigned'
                                            ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                            : 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300'
                                    }`}
                                >
                                    {rec.stall === 'None' ? 'No Stall' : rec.stall}
                                </Badge>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

function FailedTable({ records }: { records: FailedRecord[] }) {
    return (
        <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-100/90 backdrop-blur-xs dark:bg-slate-800/90">
                <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:border-slate-800">
                    <th className="px-3.5 py-2.5">Row</th>
                    <th className="px-3.5 py-2.5">Vendor Details</th>
                    <th className="px-3.5 py-2.5">Stall</th>
                    <th className="px-3.5 py-2.5">Failure Reason</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {records.map((rec, i) => {
                    const isEmailError = rec.reason.toLowerCase().includes('email');
                    const isStallError = rec.reason.toLowerCase().includes('stall');

                    return (
                        <tr
                            key={i}
                            className="bg-rose-500/5 transition-colors hover:bg-rose-500/10 dark:bg-rose-950/20 dark:hover:bg-rose-950/40"
                        >
                            <td className="px-3.5 py-2.5">
                                <span className="rounded-md bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-black text-rose-600 dark:text-rose-400">
                                    #{rec.row}
                                </span>
                            </td>
                            <td className="px-3.5 py-2.5">
                                <div className="font-extrabold text-slate-900 dark:text-white">
                                    {rec.name}
                                </div>
                                <div className="font-mono text-[10px] text-slate-500">
                                    {rec.email || 'N/A'}
                                </div>
                            </td>
                            <td className="px-3.5 py-2.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                                {rec.stall}
                            </td>
                            <td className="px-3.5 py-2.5">
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1 text-[10px] font-bold text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/60 dark:text-rose-300">
                                    {isEmailError ? (
                                        <MailX className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                    ) : isStallError ? (
                                        <Store className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                    ) : (
                                        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                    )}
                                    {rec.reason}
                                </span>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
