import {
    AlertCircle,
    CheckCircle2,
    Download,
    FileSpreadsheet,
    FileText,
    FileUp,
    Loader2,
    Sparkles,
    Upload,
    UploadCloud,
    X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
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
import axios from '@/lib/axios';
import type { ImportResultData } from './Dialogs/ImportResultDialog';

interface ImportWalkInProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onValidated?: (result: ImportResultData) => void;
}

const VALIDATION_STEPS = [
    'Reading spreadsheet data...',
    'Validating email formats & duplicates...',
    'Checking database stall availability...',
    'Preparing validation summary...',
];

export default function ImportWalkIn({
    open,
    onOpenChange,
    onValidated,
}: ImportWalkInProps) {
    const [file, setFile] = useState<File | null>(null);
    const [allPaperLoiVerified, setAllPaperLoiVerified] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isDownloadingTemplate, setIsDownloadingTemplate] = useState<'xlsx' | 'csv' | null>(null);
    const [progress, setProgress] = useState(0);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDownloadTemplate = async (format: 'xlsx' | 'csv') => {
        setIsDownloadingTemplate(format);
        try {
            const response = await axios.get(
                route('market-supervisor.walk-in.template', { format }),
                {
                    responseType: 'blob',
                },
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const fileName = `walk_in_vendor_template_${new Date().toISOString().slice(0, 10)}.${format}`;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success(`Sample template (${format.toUpperCase()}) downloaded!`);
        } catch (error) {
            console.error('Failed to download template:', error);
            toast.error('Failed to download sample template.');
        } finally {
            setIsDownloadingTemplate(null);
        }
    };

    // Dynamic progress & step text simulation
    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;

        if (isUploading) {
            setProgress(0);
            setCurrentStepIndex(0);

            interval = setInterval(() => {
                setProgress((prev) => {
                    const next = prev + Math.random() * 12 + 3;
                    if (next >= 90) {
                        if (interval) clearInterval(interval);
                        return 90;
                    }
                    if (next > 65) setCurrentStepIndex(2);
                    else if (next > 30) setCurrentStepIndex(1);
                    return next;
                });
            }, 250);
        } else {
            setProgress(100);
            setCurrentStepIndex(3);
            const timeout = setTimeout(() => setProgress(0), 500);
            return () => clearTimeout(timeout);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isUploading]);

    const validateFile = (selectedFile: File): boolean => {
        if (!selectedFile.name.match(/\.(xlsx|csv)$/i)) {
            toast.error('Invalid file type! Please upload an Excel (.xlsx) or CSV (.csv) file.');
            return false;
        }
        return true;
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && validateFile(selectedFile)) {
            setFile(selectedFile);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile && validateFile(droppedFile)) {
            setFile(droppedFile);
        }
    };

    const handleValidate = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        if (allPaperLoiVerified) {
            formData.append('all_paper_loi_verified', '1');
        }

        setIsUploading(true);

        try {
            const response = await axios.post(
                route('market-supervisor.walk-in.import'),
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );

            const data = response.data;

            setProgress(100);
            setCurrentStepIndex(3);
            await new Promise((resolve) => setTimeout(resolve, 400));

            setFile(null);
            onOpenChange(false);

            if (data.importResult && onValidated) {
                onValidated(data.importResult);
            }
        } catch (error: any) {
            console.error('Import error:', error);
            const errorMessage =
                error.response?.data?.errors?.file ||
                error.response?.data?.message ||
                'Failed to validate the file. Please try again.';
            toast.error(errorMessage);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[85vh] w-[95vw] sm:max-w-[500px] flex-col gap-0 overflow-hidden rounded-2xl border-none bg-white p-0 shadow-2xl ring-1 ring-black/5 dark:bg-[#111827] dark:ring-white/10">
                <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
                    {/* Glowing Accent Orbs */}
                    <div className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-blue-500/15 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-indigo-500/15 blur-3xl" />

                    {/* Validating Process Overlay */}
                    {isUploading && (
                        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/95 backdrop-blur-md dark:bg-[#111827]/95">
                            {/* Multi-ring Spinner */}
                            <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
                                <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20 duration-1000" />
                                <div className="absolute inset-1 animate-[spin_2.5s_linear_infinite] rounded-full border-[3px] border-blue-500/20 border-t-blue-600" />
                                <div className="absolute inset-3 animate-[spin_1.8s_linear_infinite_reverse] rounded-full border-[3px] border-indigo-500/20 border-t-indigo-500" />
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
                                    <Sparkles className="h-6 w-6 animate-pulse" />
                                </div>
                            </div>

                            <h4 className="mb-1 text-lg font-black tracking-tight text-slate-900 dark:text-white">
                                Validating Vendor Records
                            </h4>
                            <p className="mb-6 h-5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                                {VALIDATION_STEPS[currentStepIndex]}
                            </p>

                            {/* Progress bar container */}
                            <div className="w-64 space-y-2">
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 p-0.5 shadow-inner dark:bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 transition-all duration-300 ease-out"
                                        style={{
                                            width: `${Math.round(progress)}%`,
                                        }}
                                    />
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                    <span>Progress</span>
                                    <span className="font-mono text-slate-700 dark:text-slate-300">
                                        {Math.round(progress)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Header - Pinned at top */}
                    <DialogHeader className="shrink-0 border-b border-slate-100 bg-white/90 px-6 py-4 text-left dark:border-slate-800/80 dark:bg-[#111827]/90">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25">
                                    <FileUp className="h-5 w-5" />
                                </div>
                                <div>
                                    <DialogTitle className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                                        Import Vendors List
                                    </DialogTitle>
                                    <DialogDescription className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                        Bulk add walk-in vendor records
                                    </DialogDescription>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className="border-blue-500/20 bg-blue-500/5 px-2.5 py-1 text-[10px] font-bold text-blue-600 dark:text-blue-400"
                            >
                                CSV / XLSX
                            </Badge>
                        </div>
                    </DialogHeader>

                    {/* Scrollable Form Content */}
                    <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4">
                        {/* File Upload Zone */}
                        <div className="space-y-4">
                            {!file ? (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className={`group relative flex h-52 cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 ${
                                        isDragging
                                            ? 'scale-[1.01] border-blue-500 bg-blue-500/10 shadow-xl shadow-blue-500/10'
                                            : 'border-slate-200/90 bg-gradient-to-b from-slate-50/80 to-slate-100/40 hover:border-blue-500/60 hover:bg-blue-500/5 dark:border-slate-800 dark:from-slate-900/50 dark:to-slate-900/20 dark:hover:border-blue-500/50'
                                    }`}
                                >
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept=".xlsx,.csv"
                                        onChange={handleFileSelect}
                                    />

                                    {/* Modern File Icon Container with Floating Upload Badge */}
                                    <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-200/60 bg-gradient-to-br from-blue-50 to-indigo-50/80 text-blue-600 shadow-md transition-all duration-300 group-hover:scale-110 group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white dark:border-slate-700/60 dark:from-slate-800 dark:to-slate-800/80 dark:text-blue-400">
                                        <FileSpreadsheet className="h-8 w-8 transition-colors group-hover:text-white" />
                                        <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
                                            <UploadCloud className="h-3.5 w-3.5" />
                                        </div>
                                    </div>

                                    {/* Clear & Responsive Text Instructions */}
                                    <div className="px-4 text-center">
                                        <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                                            Drop your vendor spreadsheet here
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-slate-400">
                                            or{' '}
                                            <span className="font-bold text-blue-600 underline underline-offset-3 dark:text-blue-400">
                                                browse file
                                            </span>{' '}
                                            from device
                                        </p>

                                        {/* File Format Pills */}
                                        <div className="mt-2.5 flex items-center justify-center gap-1.5">
                                            <span className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-black text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                                                .XLSX
                                            </span>
                                            <span className="rounded-md border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-black text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                                                .CSV
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="animate-in fade-in zoom-in-95 flex items-center gap-4 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-indigo-500/5 to-transparent p-4 duration-200">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
                                        <FileSpreadsheet className="h-6 w-6" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">
                                                {file.name}
                                            </p>
                                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                                                Ready
                                            </span>
                                        </div>
                                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                            {(file.size / 1024).toFixed(1)} KB •{' '}
                                            {file.name
                                                .split('.')
                                                .pop()
                                                ?.toUpperCase()}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setFile(null)}
                                        className="h-9 w-9 rounded-xl text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}

                            {/* Global Physical LOI Verified Option */}
                            <label className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-50/50 p-3 cursor-pointer transition-colors hover:bg-emerald-50/80 dark:border-emerald-500/20 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30">
                                <input
                                    type="checkbox"
                                    checked={allPaperLoiVerified}
                                    onChange={(e) => setAllPaperLoiVerified(e.target.checked)}
                                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900"
                                />
                                <div className="text-left">
                                    <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                                        Physical Paper LOI submitted for all records
                                    </span>
                                    <p className="text-[11px] text-emerald-700/90 dark:text-emerald-400/90 leading-relaxed">
                                        Vendors will be marked approved immediately without the 7-day digital LOI deadline. Individual rows can also specify &quot;Yes&quot; in the spreadsheet column.
                                    </p>
                                </div>
                            </label>

                            {/* Download Sample Template Bar */}
                            <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-blue-50/70 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-500/20">
                                        <FileSpreadsheet className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-black tracking-tight text-slate-900 dark:text-slate-100">
                                            Sample Template
                                        </p>
                                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                            Pre-formatted with sample data & vacant stalls
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleDownloadTemplate('xlsx')}
                                        disabled={isDownloadingTemplate !== null}
                                        className="h-8 rounded-lg border-blue-300/80 bg-white px-2.5 text-[11px] font-bold text-blue-700 shadow-2xs hover:bg-blue-50 hover:text-blue-800 dark:border-blue-800/80 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
                                    >
                                        {isDownloadingTemplate === 'xlsx' ? (
                                            <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                                        ) : (
                                            <Download className="mr-1.5 h-3 w-3 text-blue-600 dark:text-blue-400" />
                                        )}
                                        .XLSX
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDownloadTemplate('csv')}
                                        disabled={isDownloadingTemplate !== null}
                                        className="h-8 rounded-lg px-2 text-[11px] font-bold text-slate-600 hover:bg-blue-100/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                    >
                                        {isDownloadingTemplate === 'csv' ? (
                                            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                                        ) : (
                                            <Download className="mr-1 h-3 w-3 text-slate-400" />
                                        )}
                                        .CSV
                                    </Button>
                                </div>
                            </div>

                            {/* Guidelines Box */}
                            <div className="space-y-1.5 rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                                <div className="flex items-start gap-2">
                                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                                    <div className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                                        <span className="font-bold text-slate-900 dark:text-slate-200">
                                            Required Columns:
                                        </span>{' '}
                                        <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                            first_name
                                        </code>
                                        ,{' '}
                                        <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                            last_name
                                        </code>
                                        ,{' '}
                                        <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                            email
                                        </code>
                                        ,{' '}
                                        <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                                            stall_number
                                        </code>
                                    </div>
                                </div>
                                <div className="pl-5.5 text-[10.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                                        Optional:
                                    </span>{' '}
                                    <span className="font-mono">contact_number</span>,{' '}
                                    <span className="font-mono">address</span>,{' '}
                                    <span className="font-mono">rental_start_date</span>,{' '}
                                    <span className="font-mono">rental_end_date</span>
                                </div>
                            </div>
                        </div>

                        <DialogFooter className="flex items-center gap-3 pt-2">
                            <Button
                                variant="ghost"
                                onClick={() => onOpenChange(false)}
                                disabled={isUploading}
                                className="h-11 flex-1 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleValidate}
                                disabled={!file || isUploading}
                                className="h-11 flex-[1.5] rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-black text-white shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                            >
                                {isUploading ? (
                                    <span className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Validating...
                                    </span>
                                ) : (
                                    'Validate Spreadsheet'
                                )}
                            </Button>
                        </DialogFooter>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
