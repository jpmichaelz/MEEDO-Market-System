import { router } from '@inertiajs/react';
import {
    AlertCircle,
    Check,
    CheckCircle2,
    Copy,
    Download,
    FileSpreadsheet,
    Layers,
    MailX,
    PartyPopper,
    Phone,
    Printer,
    RotateCcw,
    Search,
    ShieldCheck,
    Store,
    UserCheck,
    UserX,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { LoadingStateOverlay } from '@/components/ui/loading';

export interface SuccessfulRecord {
    row: number;
    name: string;
    email: string;
    stall: string;
    contact_number?: string;
    loi_status?: string;
    deposit_status?: string;
}

export interface FailedRecord {
    row: number;
    name: string;
    email: string;
    stall: string;
    reason: string;
}

export interface VendorCredentialItem {
    vendor_id: number;
    full_name: string;
    username: string;
    default_password?: string;
    stall?: string;
    contact_number?: string;
    email?: string;
    approval_status?: string;
    created_at?: string;
}

export interface ImportResultData {
    total_processed: number;
    successful_count: number;
    failed_count: number;
    successful_records: SuccessfulRecord[];
    failed_records: FailedRecord[];
    import_token?: string;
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
    const [searchQuery, setSearchQuery] = useState('');
    const [credentials, setCredentials] = useState<
        VendorCredentialItem[] | null
    >(null);
    const [batchTimestamp, setBatchTimestamp] = useState<string | null>(null);

    if (!result) return null;

    const canConfirm = result.successful_count > 0;

    const filteredSuccessful = useMemo(() => {
        if (!searchQuery.trim()) return result.successful_records;
        const q = searchQuery.toLowerCase();
        return result.successful_records.filter(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.stall.toLowerCase().includes(q) ||
                (r.contact_number && r.contact_number.includes(q)),
        );
    }, [result.successful_records, searchQuery]);

    const filteredFailed = useMemo(() => {
        if (!searchQuery.trim()) return result.failed_records;
        const q = searchQuery.toLowerCase();
        return result.failed_records.filter(
            (r) =>
                r.name.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.stall.toLowerCase().includes(q) ||
                r.reason.toLowerCase().includes(q),
        );
    }, [result.failed_records, searchQuery]);

    return (
        <Dialog
            open={open}
            onOpenChange={(val) => {
                if (!val) {
                    setCredentials(null);
                    setBatchTimestamp(null);
                    setSearchQuery('');
                }
                onOpenChange(val);
            }}
        >
            <LoadingStateOverlay
                isLoading={isConfirming}
                message="Creating vendor accounts and reserving market stalls..."
            >
                <DialogContent className="flex h-[80vh] max-h-[85vh] w-[95vw] sm:max-w-4xl lg:max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl border-none bg-white p-0 shadow-2xl ring-1 ring-black/5 dark:bg-[#0f172a] dark:ring-white/10">
                    {credentials && credentials.length > 0 ? (
                        <CredentialsHandoutView
                            credentials={credentials}
                            batchTimestamp={batchTimestamp}
                            onClose={() => {
                                setCredentials(null);
                                setBatchTimestamp(null);
                                setSearchQuery('');
                                onOpenChange(false);
                                onConfirmSuccess?.();
                            }}
                        />
                    ) : (
                        <>
                            {/* Header */}
                            <DialogHeader className="shrink-0 space-y-0 border-b border-slate-200/80 bg-slate-50/70 px-7 py-4.5 text-left dark:border-slate-800/80 dark:bg-slate-900/60">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25">
                                            <FileSpreadsheet className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <DialogTitle className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                                                Spreadsheet Import Validation
                                            </DialogTitle>
                                            <DialogDescription className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                                Review verified vendors and diagnostic errors before committing to the market registry
                                            </DialogDescription>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge
                                            variant="outline"
                                            className="border-slate-200 bg-white/80 px-3 py-1 font-mono text-xs font-bold text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                                        >
                                            <Layers className="mr-1.5 inline h-3.5 w-3.5 text-blue-500" />
                                            {result.total_processed} Rows Processed
                                        </Badge>
                                    </div>
                                </div>
                            </DialogHeader>

                            {/* Stat Switcher & Toolbar */}
                            <div className="shrink-0 border-b border-slate-200/60 bg-white px-7 py-3 dark:border-slate-800 dark:bg-[#0f172a]">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    {/* Tabs */}
                                    <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('successful')}
                                            className={`flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold transition-all ${
                                                activeTab === 'successful'
                                                    ? 'bg-white text-emerald-700 shadow-xs dark:bg-slate-800 dark:text-emerald-400'
                                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                                            }`}
                                        >
                                            <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                            <span>Valid Records</span>
                                            <Badge
                                                className={`ml-1 px-1.5 py-0 text-[10px] font-black ${
                                                    activeTab === 'successful'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}
                                            >
                                                {result.successful_count}
                                            </Badge>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('failed')}
                                            className={`flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold transition-all ${
                                                activeTab === 'failed'
                                                    ? 'bg-white text-rose-700 shadow-xs dark:bg-slate-800 dark:text-rose-400'
                                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                                            }`}
                                        >
                                            <UserX className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                                            <span>Invalid Records</span>
                                            <Badge
                                                className={`ml-1 px-1.5 py-0 text-[10px] font-black ${
                                                    activeTab === 'failed'
                                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}
                                            >
                                                {result.failed_count}
                                            </Badge>
                                        </button>
                                    </div>

                                    {/* Actions & Live Filter */}
                                    <div className="flex flex-1 items-center justify-end gap-2.5">
                                        <div className="relative w-full max-w-xs">
                                            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                type="text"
                                                placeholder={
                                                    activeTab === 'successful'
                                                        ? 'Filter by name, stall, phone...'
                                                        : 'Filter by error reason, stall...'
                                                }
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="h-9 w-full rounded-xl bg-slate-50 pl-8 text-xs font-medium dark:bg-slate-900/60"
                                            />
                                        </div>

                                        {activeTab === 'failed' &&
                                            result.failed_count > 0 &&
                                            result.import_token && (
                                                <a
                                                    href={route(
                                                        'market-supervisor.walk-in.export-failed',
                                                        {
                                                            token: result.import_token,
                                                        },
                                                    )}
                                                    download
                                                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-700 shadow-2xs transition hover:bg-rose-100 hover:text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
                                                    title="Download rejected records pre-filled with error descriptions"
                                                >
                                                    <Download className="h-3.5 w-3.5" />
                                                    Download Failed Rows (CSV)
                                                </a>
                                            )}
                                    </div>
                                </div>
                            </div>

                            {/* Table Container */}
                            <div className="flex min-h-0 flex-1 flex-col px-7 pt-4 pb-3">
                                <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-slate-200 shadow-inner dark:border-slate-800">
                                    {activeTab === 'successful' ? (
                                        filteredSuccessful.length === 0 ? (
                                            <EmptyState
                                                type="successful"
                                                message={
                                                    searchQuery
                                                        ? 'No valid records match your search filter.'
                                                        : 'No valid records found in spreadsheet.'
                                                }
                                            />
                                        ) : (
                                            <SuccessfulTable records={filteredSuccessful} />
                                        )
                                    ) : filteredFailed.length === 0 ? (
                                        <EmptyState
                                            type="failed"
                                            message={
                                                searchQuery
                                                    ? 'No invalid records match your search filter.'
                                                    : 'Great news! No invalid records were found.'
                                            }
                                        />
                                    ) : (
                                        <FailedTable records={filteredFailed} />
                                    )}
                                </div>
                            </div>

                            {/* Footer */}
                            <DialogFooter className="shrink-0 flex-col gap-2.5 border-t border-slate-200/80 bg-slate-50/70 px-7 py-4 sm:flex-col dark:border-slate-800/80 dark:bg-slate-900/60">
                                {!canConfirm && (
                                    <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/10 p-2 text-center text-xs font-bold text-amber-700 dark:text-amber-400">
                                        <AlertCircle className="h-4 w-4 shrink-0" />
                                        No valid records available to import. Please review errors and try again.
                                    </div>
                                )}
                                <div className="flex w-full items-center justify-between gap-3">
                                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        {canConfirm ? (
                                            <span>
                                                Ready to register{' '}
                                                <strong className="text-slate-800 dark:text-slate-200">
                                                    {result.successful_count} vendors
                                                </strong>
                                                . Invalid rows will be skipped safely.
                                            </span>
                                        ) : (
                                            <span>No accounts will be created.</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="ghost"
                                            onClick={() => onOpenChange(false)}
                                            disabled={isConfirming}
                                            className="h-11 rounded-xl px-5 text-xs font-bold text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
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
                                                    {
                                                        import_token:
                                                            result.import_token,
                                                    },
                                                    {
                                                        onSuccess: (page) => {
                                                            const creds =
                                                                (
                                                                    page.props
                                                                        .flash as any
                                                                )
                                                                    ?.importedCredentials ??
                                                                (page.flash as any)
                                                                    ?.importedCredentials;

                                                            const message =
                                                                (
                                                                    page.props
                                                                        .flash as {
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

                                                            if (
                                                                creds &&
                                                                creds.length > 0
                                                            ) {
                                                                setCredentials(
                                                                    creds,
                                                                );
                                                                const ts =
                                                                    (
                                                                        page.props
                                                                            .flash as any
                                                                    )
                                                                        ?.batchTimestamp ??
                                                                    (
                                                                        page.flash as any
                                                                    )
                                                                        ?.batchTimestamp ??
                                                                    creds[0]
                                                                        ?.created_at;
                                                                if (ts)
                                                                    setBatchTimestamp(
                                                                        ts,
                                                                    );
                                                            } else {
                                                                onOpenChange(false);
                                                                onConfirmSuccess?.();
                                                            }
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
                                            className="h-11 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 text-xs font-black text-white shadow-xl shadow-emerald-500/25 transition-all hover:scale-[1.02] hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                                        >
                                            {isConfirming
                                                ? 'Processing Registry...'
                                                : `Confirm & Import (${result.successful_count} Vendors)`}
                                        </Button>
                                    </div>
                                </div>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </LoadingStateOverlay>
        </Dialog>
    );
}

function EmptyState({
    type,
    message,
}: {
    type: 'successful' | 'failed';
    message: string;
}) {
    return (
        <div className="flex h-full min-h-[240px] flex-col items-center justify-center p-8 text-center">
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
                {type === 'failed' ? 'No Rejected Records' : 'No Valid Records'}
            </p>
            <p className="mt-1 max-w-sm text-xs font-medium text-slate-500">{message}</p>
        </div>
    );
}

function SuccessfulTable({ records }: { records: SuccessfulRecord[] }) {
    return (
        <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs dark:bg-slate-800/95">
                <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:border-slate-800">
                    <th scope="col" className="w-14 px-4 py-3 text-center">Row</th>
                    <th scope="col" className="w-60 px-4 py-3">Vendor Name</th>
                    <th scope="col" className="w-40 px-4 py-3">Contact</th>
                    <th scope="col" className="w-64 px-4 py-3">System Identifier</th>
                    <th scope="col" className="w-36 px-4 py-3">Stall Allocation</th>
                    <th scope="col" className="w-40 px-4 py-3">LOI Status</th>
                    <th scope="col" className="w-44 px-4 py-3">Security Deposit</th>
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
                            <td className="px-4 py-3 text-center">
                                <span className="rounded-md bg-slate-200/60 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                    #{rec.row}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8 shrink-0 border border-emerald-500/20 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                        <AvatarFallback className="text-[11px] font-black">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="font-extrabold text-slate-900 dark:text-white">
                                        {rec.name}
                                    </span>
                                </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                                {rec.contact_number && rec.contact_number !== 'None' ? (
                                    <span className="inline-flex items-center gap-1.5 font-semibold">
                                        <Phone className="h-3 w-3 text-slate-400" />
                                        {rec.contact_number}
                                    </span>
                                ) : (
                                    <span className="text-slate-400 italic">No phone</span>
                                )}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                                <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-slate-800 dark:text-slate-300">
                                    {rec.email}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                <Badge
                                    className={`px-2.5 py-0.5 text-[11px] font-black tracking-tight ${
                                        rec.stall === 'None' ||
                                        rec.stall === 'None Assigned'
                                            ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                            : 'bg-emerald-500/15 text-emerald-700 border border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300'
                                    }`}
                                >
                                    <Store className="mr-1 inline h-3 w-3" />
                                    {rec.stall === 'None'
                                        ? 'No Stall'
                                        : rec.stall}
                                </Badge>
                            </td>
                            <td className="px-4 py-3">
                                <Badge
                                    className={`px-2.5 py-0.5 text-[11px] font-bold ${
                                        rec.loi_status?.includes('Verified')
                                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                                    }`}
                                >
                                    <ShieldCheck className="mr-1 inline h-3 w-3" />
                                    {rec.loi_status || 'Pending (7 days)'}
                                </Badge>
                            </td>
                            <td className="px-4 py-3">
                                <Badge
                                    className={`px-2.5 py-0.5 text-[11px] font-bold ${
                                        rec.deposit_status?.includes('Paid')
                                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                            : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                                    }`}
                                >
                                    <ShieldCheck className="mr-1 inline h-3 w-3" />
                                    {rec.deposit_status || (rec.loi_status?.includes('Verified') ? 'Paid (Security Deposit)' : 'Pending (RCC Window)')}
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
            <thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur-xs dark:bg-slate-800/95">
                <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:border-slate-800">
                    <th scope="col" className="w-14 px-4 py-3 text-center">Row</th>
                    <th scope="col" className="w-64 px-4 py-3">Vendor Details</th>
                    <th scope="col" className="w-36 px-4 py-3">Target Stall</th>
                    <th scope="col" className="px-4 py-3">Validation Failure Diagnosis</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
                {records.map((rec, i) => {
                    const isEmailError = rec.reason
                        .toLowerCase()
                        .includes('email');
                    const isStallError = rec.reason
                        .toLowerCase()
                        .includes('stall');
                    const isPhoneError =
                        rec.reason.toLowerCase().includes('contact') ||
                        rec.reason.toLowerCase().includes('phone');

                    return (
                        <tr
                            key={i}
                            className="bg-rose-500/5 transition-colors hover:bg-rose-500/10 dark:bg-rose-950/20 dark:hover:bg-rose-950/30"
                        >
                            <td className="px-4 py-3 text-center">
                                <span className="rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] font-black text-rose-600 dark:text-rose-400">
                                    #{rec.row}
                                </span>
                            </td>
                            <td className="px-4 py-3">
                                <div className="font-extrabold text-slate-900 dark:text-white">
                                    {rec.name}
                                </div>
                                <div className="font-mono text-[11px] text-slate-500">
                                    {rec.email || 'No email provided'}
                                </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                                <Badge variant="outline" className="border-slate-300 dark:border-slate-700">
                                    {rec.stall}
                                </Badge>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
                                    {isEmailError ? (
                                        <MailX className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    ) : isStallError ? (
                                        <Store className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    ) : isPhoneError ? (
                                        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    ) : (
                                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    )}
                                    <span className="font-medium leading-relaxed">
                                        {rec.reason}
                                    </span>
                                </div>
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

function CredentialsHandoutView({
    credentials,
    onClose,
    batchTimestamp,
}: {
    credentials: VendorCredentialItem[];
    onClose: () => void;
    batchTimestamp?: string | null;
}) {
    const [cardSearch, setCardSearch] = useState('');

    const filteredCards = useMemo(() => {
        if (!cardSearch.trim()) return credentials;
        const q = cardSearch.toLowerCase();
        return credentials.filter(
            (c) =>
                c.full_name.toLowerCase().includes(q) ||
                c.username.toLowerCase().includes(q) ||
                (c.stall && c.stall.toLowerCase().includes(q)),
        );
    }, [credentials, cardSearch]);

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            toast.error('Pop-up blocked. Please allow pop-ups to print slips.');
            return;
        }

        const cardsHtml = credentials
            .map(
                (c) => `
            <div style="border: 2px dashed #0284c7; border-radius: 8px; padding: 16px; margin-bottom: 16px; font-family: sans-serif; background: #fff; page-break-inside: avoid;">
                <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="font-size: 14px; text-transform: uppercase; color: #0369a1;">MEEDO - Public Market of Balingasag</strong>
                        <div style="font-size: 11px; color: #64748b;">Walk-in Vendor Credential Claim Slip</div>
                    </div>
                    <div style="font-size: 11px; font-weight: bold; background: #e0f2fe; color: #0369a1; padding: 3px 8px; border-radius: 4px;">
                        ${c.stall || 'Stall N/A'}
                    </div>
                </div>
                <div style="margin-bottom: 6px; font-size: 13px;"><strong>Vendor Name:</strong> ${c.full_name}</div>
                <div style="margin-bottom: 6px; font-size: 13px;"><strong>Assigned Stall:</strong> ${c.stall || 'Unassigned'}</div>
                <div style="margin-bottom: 6px; font-size: 13px;"><strong>Contact Number:</strong> ${c.contact_number || 'N/A'}</div>
                <div style="margin-bottom: 6px; font-size: 13px;"><strong>System Username:</strong> <span style="font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-weight: bold;">${c.username}</span></div>
                <div style="margin-bottom: 6px; font-size: 13px;"><strong>Temporary Password:</strong> <span style="font-family: monospace; background: #fef08a; padding: 2px 6px; border-radius: 4px; font-weight: bold;">password12345</span></div>
                <div style="margin-top: 10px; font-size: 10px; color: #64748b; border-top: 1px dotted #cbd5e1; padding-top: 6px;">
                    Please present this slip at the MEEDO Office. You may log in to the portal using your username and temporary password.
                </div>
            </div>
        `,
            )
            .join('');

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>MEEDO Walk-in Vendor Claim Slips</title>
                    <style>
                        body { margin: 20px; font-family: system-ui, sans-serif; }
                        @media print { body { margin: 0; } }
                    </style>
                </head>
                <body>
                    <h2 style="text-align: center; margin-bottom: 20px;">Walk-in Vendor Credential Handout Slips</h2>
                    ${cardsHtml}
                    <script>
                        window.onload = function() { window.print(); }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <div className="flex h-full flex-col">
            <DialogHeader className="shrink-0 border-b border-slate-200/80 bg-emerald-50/60 px-7 py-4.5 text-left dark:border-slate-800/80 dark:bg-emerald-950/20">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20">
                            <PartyPopper className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                                Import Complete — Credential Distribution
                            </DialogTitle>
                            <DialogDescription className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                {credentials.length} walk-in vendor accounts created and ready for handout
                            </DialogDescription>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <div className="relative w-48">
                            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                type="text"
                                placeholder="Find slip..."
                                value={cardSearch}
                                onChange={(e) => setCardSearch(e.target.value)}
                                className="h-8 rounded-lg bg-white pl-8 text-xs dark:bg-slate-900"
                            />
                        </div>
                        <Badge
                            variant="outline"
                            className="border-emerald-500/30 bg-emerald-500/10 font-bold text-emerald-700 dark:text-emerald-300"
                        >
                            <Check className="mr-1 inline h-3 w-3 stroke-[3]" />
                            {credentials.length} Slips Generated
                        </Badge>
                    </div>
                </div>
            </DialogHeader>

            {/* List of generated vendor slips */}
            <div className="flex-1 min-h-0 overflow-y-auto p-7 space-y-4">
                <div className="rounded-xl border border-blue-500/20 bg-blue-50/50 p-3.5 text-xs text-blue-900 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-blue-200">
                    <p className="font-bold">Distribution Guidelines</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-blue-700 dark:text-blue-300">
                        Print physical claim slips to hand out directly to walk-in vendors, or download the CSV roster for MEEDO records.
                        Vendors can immediately log in using their username and temporary password.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCards.map((c, i) => (
                        <div
                            key={i}
                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                                        {c.full_name}
                                    </span>
                                    <Badge className="shrink-0 text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 font-bold">
                                        {c.stall || 'Unassigned'}
                                    </Badge>
                                </div>

                                <div className="mt-3 space-y-1.5 font-mono text-xs">
                                    <div className="flex items-center justify-between rounded-md bg-slate-50 px-2 py-1 dark:bg-slate-800/60">
                                        <span className="text-[11px] text-slate-500">Username:</span>
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-slate-800 dark:text-slate-200">
                                                {c.username}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(c.username);
                                                    toast.success(`Copied username: ${c.username}`);
                                                }}
                                                className="cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                                title="Copy username"
                                            >
                                                <Copy className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between rounded-md bg-amber-500/10 px-2 py-1 dark:bg-amber-500/15">
                                        <span className="text-[11px] text-amber-700 dark:text-amber-400">Password:</span>
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-amber-800 dark:text-amber-300">
                                                password12345
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigator.clipboard.writeText('password12345');
                                                    toast.success('Copied temporary password');
                                                }}
                                                className="cursor-pointer text-amber-600 hover:text-amber-800 dark:text-amber-400"
                                                title="Copy password"
                                            >
                                                <Copy className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] text-slate-400 dark:border-slate-800">
                                <span>{c.contact_number || 'No phone'}</span>
                                <span className="font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                    {c.approval_status || 'active'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <DialogFooter className="shrink-0 flex-row items-center justify-between gap-3 border-t border-slate-200/80 bg-slate-50/70 px-7 py-4 dark:border-slate-800/80 dark:bg-slate-900/60">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                        if (
                            confirm(
                                'Are you sure you want to rollback this import? All accounts created in this batch will be deleted and reserved stalls returned to available.',
                            )
                        ) {
                            router.post(
                                route('market-supervisor.walk-in.rollback'),
                                {
                                    imported_at: batchTimestamp,
                                },
                                {
                                    onSuccess: () => {
                                        toast.success(
                                            'Import batch rolled back successfully.',
                                        );
                                        onClose();
                                    },
                                    onError: () => {
                                        toast.error(
                                            'Failed to rollback import batch.',
                                        );
                                    },
                                },
                            );
                        }
                    }}
                    className="gap-1.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    title="Undo this import batch immediately"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Rollback Batch
                </Button>

                <div className="flex items-center gap-2.5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            window.location.href = route(
                                'market-supervisor.walk-in.export-credentials',
                            );
                        }}
                        className="h-10 rounded-xl px-4 text-xs font-bold gap-1.5"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Download CSV
                    </Button>
                    <Button
                        type="button"
                        onClick={handlePrint}
                        className="h-10 rounded-xl bg-blue-600 px-5 text-white text-xs font-bold gap-1.5 shadow-md shadow-blue-500/20 hover:bg-blue-700"
                    >
                        <Printer className="h-3.5 w-3.5" />
                        Print Slips
                    </Button>
                    <Button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-xl bg-slate-900 px-5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                    >
                        Done
                    </Button>
                </div>
            </DialogFooter>
        </div>
    );
}
