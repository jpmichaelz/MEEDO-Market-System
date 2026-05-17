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
import {
    AlertCircle,
    Check,
    CheckCircle2,
    FileSpreadsheet,
    Layers,
    UserCheck,
    UserX,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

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
}

export default function ImportResultDialog({
    open,
    onOpenChange,
    result,
}: ImportResultDialogProps) {
    const [activeTab, setActiveTab] = useState<'successful' | 'failed'>(
        'successful',
    );

    if (!result) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[720px] p-0 overflow-hidden border-none bg-white dark:bg-[#161B22] shadow-2xl ring-1 ring-black/5 dark:ring-white/5">
                <div className="relative overflow-hidden">
                    {/* Background glow effects */}
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none" />

                    <div className="relative p-6 space-y-6">
                        {/* Header */}
                        <DialogHeader className="text-left space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
                                        <FileSpreadsheet className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                            Import Summary
                                        </DialogTitle>
                                        <DialogDescription className="text-sm font-medium text-slate-500">
                                            Overview of walk-in vendor data
                                            import
                                        </DialogDescription>
                                    </div>
                                </div>
                                <Badge
                                    variant="outline"
                                    className="px-3 py-1 text-sm font-bold bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                                >
                                    <Layers className="w-4 h-4 mr-1 text-blue-500 inline" />
                                    {result.total_processed} Total Processed
                                </Badge>
                            </div>
                        </DialogHeader>

                        {/* Top Stats Overview Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div
                                onClick={() => setActiveTab('successful')}
                                className={`cursor-pointer flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 ${
                                    activeTab === 'successful'
                                        ? 'bg-emerald-500/10 border-emerald-500/40 shadow-lg shadow-emerald-500/5 ring-2 ring-emerald-500/20'
                                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-emerald-500/30'
                                }`}
                            >
                                <div className="space-y-1">
                                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                        <UserCheck className="w-4 h-4" />{' '}
                                        Successful Imports
                                    </p>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                                        {result.successful_count}
                                    </h3>
                                </div>
                                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
                                    <Check className="w-6 h-6 stroke-[3]" />
                                </div>
                            </div>

                            <div
                                onClick={() => setActiveTab('failed')}
                                className={`cursor-pointer flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 ${
                                    activeTab === 'failed'
                                        ? 'bg-rose-500/10 border-rose-500/40 shadow-lg shadow-rose-500/5 ring-2 ring-rose-500/20'
                                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-rose-500/30'
                                }`}
                            >
                                <div className="space-y-1">
                                    <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                                        <UserX className="w-4 h-4" /> Failed
                                        Imports
                                    </p>
                                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                                        {result.failed_count}
                                    </h3>
                                </div>
                                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-rose-500 text-white shadow-md shadow-rose-500/30">
                                    <XCircle className="w-6 h-6 stroke-[2]" />
                                </div>
                            </div>
                        </div>

                        {/* Section Content */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                                <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    {activeTab === 'successful' ? (
                                        <>
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500 inline" />
                                            Successful Records (
                                            {result.successful_count})
                                        </>
                                    ) : (
                                        <>
                                            <AlertCircle className="w-5 h-5 text-rose-500 inline" />
                                            Failed Records (
                                            {result.failed_count})
                                        </>
                                    )}
                                </h4>
                                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1">
                                    <button
                                        onClick={() =>
                                            setActiveTab('successful')
                                        }
                                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                            activeTab === 'successful'
                                                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        Successful ({result.successful_count})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('failed')}
                                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                                            activeTab === 'failed'
                                                ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm'
                                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        Failed ({result.failed_count})
                                    </button>
                                </div>
                            </div>

                            {/* Tables Container */}
                            <div className="max-h-[320px] overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                                {activeTab === 'successful' ? (
                                    result.successful_records.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
                                            <CheckCircle2 className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2" />
                                            <p className="text-sm font-semibold">
                                                No successful records found.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                            <table className="w-full text-left border-collapse text-sm">
                                                <thead>
                                                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold text-xs uppercase tracking-wider">
                                                        <th className="py-3 px-4">
                                                            Row
                                                        </th>
                                                        <th className="py-3 px-4">
                                                            Vendor Name
                                                        </th>
                                                        <th className="py-3 px-4">
                                                            Email
                                                        </th>
                                                        <th className="py-3 px-4">
                                                            Stall Assignment
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                                    {result.successful_records.map(
                                                        (rec, i) => (
                                                            <tr
                                                                key={i}
                                                                className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                                                            >
                                                                <td className="py-3 px-4 font-bold text-slate-500">
                                                                    #{rec.row}
                                                                </td>
                                                                <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                                                                    {rec.name}
                                                                </td>
                                                                <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                                                    {rec.email}
                                                                </td>
                                                                <td className="py-3 px-4">
                                                                    <Badge
                                                                        variant={
                                                                            rec.stall ===
                                                                                'None' ||
                                                                            rec.stall ===
                                                                                'None Assigned'
                                                                                ? 'secondary'
                                                                                : 'default'
                                                                        }
                                                                        className={
                                                                            rec.stall !==
                                                                                'None' &&
                                                                            rec.stall !==
                                                                                'None Assigned'
                                                                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800 font-bold'
                                                                                : 'font-medium'
                                                                        }
                                                                    >
                                                                        {rec.stall ===
                                                                        'None'
                                                                            ? 'None Assigned'
                                                                            : rec.stall}
                                                                    </Badge>
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    )
                                ) : result.failed_records.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
                                        <XCircle className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-2" />
                                        <p className="text-sm font-semibold">
                                            No failed records found. Excellent!
                                        </p>
                                    </div>
                                ) : (
                                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                        <table className="w-full text-left border-collapse text-sm">
                                            <thead>
                                                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold text-xs uppercase tracking-wider">
                                                    <th className="py-3 px-4">
                                                        Row
                                                    </th>
                                                    <th className="py-3 px-4">
                                                        Vendor Info
                                                    </th>
                                                    <th className="py-3 px-4">
                                                        Stall ID
                                                    </th>
                                                    <th className="py-3 px-4">
                                                        Failure Reason
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                                {result.failed_records.map(
                                                    (rec, i) => (
                                                        <tr
                                                            key={i}
                                                            className="hover:bg-rose-50/50 dark:hover:bg-rose-950/20 transition-colors"
                                                        >
                                                            <td className="py-3 px-4 font-bold text-rose-500">
                                                                #{rec.row}
                                                            </td>
                                                            <td className="py-3 px-4">
                                                                <div className="font-bold text-slate-900 dark:text-white">
                                                                    {rec.name}
                                                                </div>
                                                                <div className="text-xs text-slate-500">
                                                                    {rec.email}
                                                                </div>
                                                            </td>
                                                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-mono text-xs">
                                                                {rec.stall}
                                                            </td>
                                                            <td className="py-3 px-4">
                                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs font-bold leading-tight">
                                                                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                                                    {rec.reason}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer */}
                        <DialogFooter className="pt-2">
                            <Button
                                onClick={() => onOpenChange(false)}
                                className="w-full rounded-xl h-12 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-black shadow-lg shadow-slate-900/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                            >
                                Done & Close
                            </Button>
                        </DialogFooter>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
