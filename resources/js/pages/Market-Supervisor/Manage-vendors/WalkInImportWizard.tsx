import { router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    Copy,
    Download,
    FileSpreadsheet,
    Loader2,
    PartyPopper,
    Phone,
    Printer,
    RotateCcw,
    Search,
    ShieldCheck,
    Sparkles,
    Store,
    UploadCloud,
    X,
    XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import axios from '@/lib/axios';

export interface SuccessfulRecord {
    row: number;
    name: string;
    email: string;
    stall: string;
    establishment?: string;
    section?: string;
    contact_number?: string;
    loi_status?: string;
}

export interface FailedRecord {
    row: number;
    name: string;
    email: string;
    stall: string;
    establishment?: string;
    section?: string;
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

interface WalkInImportWizardProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const VALIDATION_STEPS = [
    'Reading spreadsheet data...',
    'Validating email formats & duplicates...',
    'Checking database stall availability...',
    'Preparing validation summary...',
];

export default function WalkInImportWizard({
    open,
    onClose,
    onSuccess,
}: WalkInImportWizardProps) {
    const page = usePage();

    // Wizard Step: 1 = Upload, 2 = Validate/Spreadsheet, 3 = Credentials
    const [step, setStep] = useState<1 | 2 | 3>(1);

    // Step 1 State
    const [file, setFile] = useState<File | null>(null);
    const [allPaperLoiVerified, setAllPaperLoiVerified] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [stepIndexText, setStepIndexText] = useState(0);
    const [isDownloadingTemplate, setIsDownloadingTemplate] = useState<
        'xlsx' | 'csv' | null
    >(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Step 2 State
    const [importResult, setImportResult] = useState<ImportResultData | null>(
        null,
    );
    const [activeTab, setActiveTab] = useState<'all' | 'successful' | 'failed'>(
        'all',
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [isConfirming, setIsConfirming] = useState(false);

    // Step 3 State
    const [credentials, setCredentials] = useState<
        VendorCredentialItem[] | null
    >(null);
    const [batchTimestamp, setBatchTimestamp] = useState<string | null>(null);
    const [credentialSearch, setCredentialSearch] = useState('');

    // Reset when wizard closes
    useEffect(() => {
        if (!open) {
            setStep(1);
            setFile(null);
            setImportResult(null);
            setCredentials(null);
            setBatchTimestamp(null);
            setSearchQuery('');
            setCredentialSearch('');
        }
    }, [open]);

    // Download template helper
    const handleDownloadTemplate = async (format: 'xlsx' | 'csv') => {
        setIsDownloadingTemplate(format);
        try {
            const response = await axios.get(
                route('market-supervisor.walk-in.template', { format }),
                { responseType: 'blob' },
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
            toast.success(`Template (${format.toUpperCase()}) downloaded!`);
        } catch (error) {
            console.error('Failed to download template:', error);
            toast.error('Failed to download template.');
        } finally {
            setIsDownloadingTemplate(null);
        }
    };

    // Step 1: Upload & Validate
    const handleUploadSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!file) {
            toast.error('Please select an Excel or CSV file to import.');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        if (allPaperLoiVerified) {
            formData.append('all_paper_loi_verified', '1');
        }

        setIsValidating(true);
        setUploadProgress(15);
        setStepIndexText(0);

        const progressInterval = setInterval(() => {
            setUploadProgress((prev) => {
                const next = prev + Math.random() * 15 + 5;
                if (next >= 90) {
                    clearInterval(progressInterval);
                    return 90;
                }
                if (next > 65) setStepIndexText(2);
                else if (next > 35) setStepIndexText(1);
                return next;
            });
        }, 250);

        try {
            const response = await axios.post(
                route('market-supervisor.walk-in.import'),
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Accept: 'application/json',
                    },
                },
            );

            clearInterval(progressInterval);
            setUploadProgress(100);
            setStepIndexText(3);

            const data = response.data?.importResult as ImportResultData;
            if (!data) {
                throw new Error('No validation data returned from server.');
            }

            setImportResult(data);
            setActiveTab(
                data.failed_count > 0 && data.successful_count === 0
                    ? 'failed'
                    : 'all',
            );
            setStep(2);

            toast.success(
                `Validation Complete: ${data.successful_count} valid, ${data.failed_count} invalid records.`,
            );
        } catch (error: any) {
            clearInterval(progressInterval);
            console.error('Upload validation error:', error);
            const msg =
                error.response?.data?.message ||
                error.message ||
                'Failed to validate spreadsheet file.';
            toast.error(msg);
        } finally {
            setIsValidating(false);
            setUploadProgress(0);
        }
    };

    // Step 2: Confirm & Import
    const handleConfirmImport = async () => {
        if (!importResult || importResult.successful_count === 0) return;

        setIsConfirming(true);
        try {
            const response = await axios.post(
                route('market-supervisor.walk-in.confirm'),
                {
                    import_token: importResult.import_token,
                },
                {
                    headers: {
                        Accept: 'application/json',
                    },
                },
            );

            const data = response.data;
            const creds = data?.importedCredentials as VendorCredentialItem[];
            const ts =
                data?.batch_timestamp ||
                creds?.[0]?.created_at ||
                new Date().toISOString();

            toast.success(
                data?.message || 'Walk-in vendors registered successfully!',
            );

            if (creds && creds.length > 0) {
                setCredentials(creds);
                setBatchTimestamp(ts);
                setStep(3);
            } else {
                onSuccess();
                onClose();
            }
        } catch (error: any) {
            console.error('Confirm import error:', error);
            const msg =
                error.response?.data?.message ||
                error.message ||
                'Failed to confirm and import vendors.';
            toast.error(msg);
        } finally {
            setIsConfirming(false);
        }
    };

    // Print slips helper for Step 3
    const handlePrint = () => {
        if (!credentials) return;
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        printWindow.document.write(`
            <html>
                <head>
                    <title>Vendor Credentials - MEEDO Public Market</title>
                    <style>
                        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 20px; color: #1e293b; }
                        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
                        .slip { border: 1.5px dashed #94a3b8; padding: 14px; border-radius: 8px; page-break-inside: avoid; }
                        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 8px; }
                        .title { font-weight: 800; font-size: 14px; color: #0f172a; }
                        .stall { font-weight: bold; background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 4px; font-size: 11px; }
                        .row { display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0; }
                        .label { color: #64748b; font-weight: 500; }
                        .val { font-family: monospace; font-weight: bold; }
                        .footer { margin-top: 8px; font-size: 10px; color: #94a3b8; text-align: center; }
                        @media print { body { padding: 0; } }
                    </style>
                </head>
                <body>
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h2 style="margin: 0; font-size: 18px;">MEEDO Balingasag Public Market</h2>
                        <p style="margin: 4px 0; font-size: 12px; color: #64748b;">Walk-in Vendor Account Claim Slips</p>
                    </div>
                    <div class="grid">
                        ${credentials
                            .map(
                                (c) => `
                            <div class="slip">
                                <div class="header">
                                    <span class="title">${c.full_name}</span>
                                    <span class="stall">${c.stall || 'Stall N/A'}</span>
                                </div>
                                <div class="row"><span class="label">Username:</span><span class="val">${c.username}</span></div>
                                <div class="row"><span class="label">Temporary Password:</span><span class="val">${c.default_password || 'password12345'}</span></div>
                                <div class="row"><span class="label">Contact:</span><span>${c.contact_number || 'N/A'}</span></div>
                                <div class="footer">Please change your password upon your first login.</div>
                            </div>
                        `,
                            )
                            .join('')}
                    </div>
                    <script>
                        window.onload = function() { window.print(); window.close(); };
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    // Filtered lists for Step 2
    const displayRecords = useMemo(() => {
        if (!importResult) return [];
        let items: Array<{
            type: 'valid' | 'invalid';
            row: number;
            name: string;
            email: string;
            stall: string;
            establishment?: string;
            section?: string;
            contact?: string;
            loi?: string;
            reason?: string;
        }> = [];

        if (activeTab === 'all' || activeTab === 'successful') {
            items.push(
                ...importResult.successful_records.map((r) => ({
                    type: 'valid' as const,
                    row: r.row,
                    name: r.name,
                    email: r.email,
                    stall: r.stall,
                    establishment: r.establishment,
                    section: r.section,
                    contact: r.contact_number,
                    loi: r.loi_status,
                })),
            );
        }

        if (activeTab === 'all' || activeTab === 'failed') {
            items.push(
                ...importResult.failed_records.map((r) => ({
                    type: 'invalid' as const,
                    row: r.row,
                    name: r.name,
                    email: r.email,
                    stall: r.stall,
                    establishment: r.establishment,
                    section: r.section,
                    reason: r.reason,
                })),
            );
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            items = items.filter(
                (item) =>
                    item.name.toLowerCase().includes(q) ||
                    item.email.toLowerCase().includes(q) ||
                    item.stall.toLowerCase().includes(q) ||
                    (item.section && item.section.toLowerCase().includes(q)) ||
                    (item.establishment &&
                        item.establishment.toLowerCase().includes(q)) ||
                    (item.contact && item.contact.includes(q)) ||
                    (item.reason && item.reason.toLowerCase().includes(q)),
            );
        }

        return items.sort((a, b) => a.row - b.row);
    }, [importResult, activeTab, searchQuery]);

    // Filtered cards for Step 3
    const filteredCredentials = useMemo(() => {
        if (!credentials) return [];
        if (!credentialSearch.trim()) return credentials;
        const q = credentialSearch.toLowerCase();
        return credentials.filter(
            (c) =>
                c.full_name.toLowerCase().includes(q) ||
                c.username.toLowerCase().includes(q) ||
                (c.stall && c.stall.toLowerCase().includes(q)) ||
                (c.contact_number && c.contact_number.includes(q)),
        );
    }, [credentials, credentialSearch]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 animate-in fade-in duration-200 overflow-hidden">
            {/* Floating Back Button */}
            <button
                type="button"
                onClick={() => {
                    if (step === 3) {
                        if (importResult) setStep(2);
                        else onClose();
                    } else if (step === 2) {
                        setStep(1);
                    } else {
                        onClose();
                    }
                }}
                className="fixed top-2.5 left-3 sm:left-4 z-40 inline-flex items-center justify-center h-8 px-3 gap-1.5 text-xs font-semibold rounded-lg bg-white/95 dark:bg-[#161B26]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 dark:hover:bg-slate-800 dark:hover:text-white dark:hover:border-slate-700 transition-all duration-150 cursor-pointer"
                title={
                    step === 2
                        ? 'Back to Step 1 (Upload)'
                        : step === 3
                          ? 'Back to Step 2 (Validation)'
                          : 'Back to Manage Vendors'
                }
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
            </button>

            {/* Floating Step Indicator */}
            <div className="fixed top-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 bg-white/95 dark:bg-[#161B26]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-full px-2.5 py-1 shadow-xs text-[11px] font-bold">
                <button
                    type="button"
                    onClick={() => {
                        if (step > 1 && !isConfirming) setStep(1);
                    }}
                    className={`px-2 py-0.5 rounded-full transition-all flex items-center gap-1 ${
                        step === 1
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : step > 1
                              ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer'
                              : 'text-slate-400'
                    }`}
                >
                    {step > 1 && <Check className="h-3 w-3" />}
                    <span>1. Upload</span>
                </button>
                <span className="text-slate-300 dark:text-slate-700 text-[10px]">
                    →
                </span>
                <button
                    type="button"
                    onClick={() => {
                        if (importResult && step === 3) setStep(2);
                    }}
                    className={`px-2 py-0.5 rounded-full transition-all flex items-center gap-1 ${
                        step === 2
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : step > 2
                              ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer'
                              : 'text-slate-400'
                    }`}
                >
                    {step > 2 && <Check className="h-3 w-3" />}
                    <span>2. Validate</span>
                </button>
                <span className="text-slate-300 dark:text-slate-700 text-[10px]">
                    →
                </span>
                <span
                    className={`px-2 py-0.5 rounded-full ${
                        step === 3
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'text-slate-400'
                    }`}
                >
                    3. Accounts
                </span>
            </div>

            {/* Floating Close Button */}
            <button
                type="button"
                onClick={onClose}
                className="fixed top-2.5 right-3 sm:right-4 z-40 inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/95 dark:bg-[#161B26]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100 hover:border-slate-300 dark:hover:text-white dark:hover:bg-slate-800 dark:hover:border-slate-700 transition-all duration-150 cursor-pointer"
                aria-label="Close"
            >
                <X className="h-3.5 w-3.5" />
            </button>

            {/* Main Content Area */}
            <main className="flex-1 min-h-0 flex flex-col overflow-hidden pt-12">
                {/* ================= STEP 1: UPLOAD ================= */}
                {step === 1 && (
                    <div className="flex-1 flex items-center justify-center p-3 sm:p-4 overflow-hidden">
                        <div className="w-full max-w-lg bg-white dark:bg-[#161B26] border border-slate-200/90 dark:border-white/10 rounded-xl shadow-xl ring-1 ring-slate-900/5 dark:ring-white/10 p-4 sm:p-5 space-y-3">
                            {/* Header Intro */}
                            <div className="text-center space-y-1">
                                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm mb-0.5">
                                    <FileSpreadsheet className="h-4 w-4" />
                                </div>
                                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                                    Import Walk-in Vendor List
                                </h1>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Upload an Excel (.xlsx) or CSV file with
                                    vendor records.
                                </p>
                            </div>

                            {/* Dropzone Area */}
                            <div
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setIsDragging(false);
                                    if (e.dataTransfer.files?.[0]) {
                                        setFile(e.dataTransfer.files[0]);
                                    }
                                }}
                                onClick={() => fileInputRef.current?.click()}
                                className={`relative cursor-pointer rounded-xl border-2 border-dashed p-4 text-center transition-all ${
                                    isDragging
                                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                                        : file
                                          ? 'border-emerald-400 bg-emerald-50/50 dark:border-emerald-600/40 dark:bg-emerald-950/20'
                                          : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 hover:border-blue-400 hover:bg-blue-50/40 dark:hover:bg-slate-900/80'
                                }`}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.csv,.txt"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            setFile(e.target.files[0]);
                                        }
                                    }}
                                    className="hidden"
                                />

                                {file ? (
                                    <div className="flex items-center justify-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white shrink-0">
                                            <CheckCircle2 className="h-5 w-5" />
                                        </div>
                                        <div className="text-left min-w-0">
                                            <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate block max-w-xs">
                                                {file.name}
                                            </span>
                                            <span className="text-[11px] text-slate-500">
                                                {(file.size / 1024).toFixed(1)}{' '}
                                                KB — Click to change
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-1.5 py-1">
                                        <UploadCloud className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                                        <div className="text-xs">
                                            <span className="font-bold text-blue-600 dark:text-blue-400">
                                                Choose file
                                            </span>
                                            <span className="text-slate-500">
                                                {' '}
                                                or drag here
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-slate-400">
                                            Excel (.xlsx) or CSV up to 10MB
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Option Checkbox */}
                            <div className="rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/30 p-2.5">
                                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={allPaperLoiVerified}
                                        onChange={(e) =>
                                            setAllPaperLoiVerified(
                                                e.target.checked,
                                            )
                                        }
                                        className="mt-0.5 h-3.5 w-3.5 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
                                    />
                                    <div className="text-[11px] leading-snug">
                                        <span className="font-bold text-blue-900 dark:text-blue-200 block">
                                            Mark all rows as Physical LOI
                                            Verified
                                        </span>
                                        <span className="text-blue-700 dark:text-blue-300 text-[10px]">
                                            Physical paper LOIs are signed and
                                            filed in office. Instant approval
                                            without 7-day upload.
                                        </span>
                                    </div>
                                </label>
                            </div>

                            {/* Validation Loading Progress */}
                            {isValidating && (
                                <div className="space-y-1.5 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                                    <div className="flex items-center justify-between text-[11px]">
                                        <span className="font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                            {VALIDATION_STEPS[stepIndexText] ||
                                                'Processing rows...'}
                                        </span>
                                        <span className="font-mono text-slate-500 text-[10px]">
                                            {Math.round(uploadProgress)}%
                                        </span>
                                    </div>
                                    <div className="h-1 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-600 rounded-full transition-all duration-300"
                                            style={{
                                                width: `${uploadProgress}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Template Downloads */}
                            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5 px-0.5">
                                <span>Need sample format?</span>
                                <div className="flex items-center gap-1.5">
                                    <span>Template:</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDownloadTemplate('xlsx')
                                        }
                                        disabled={
                                            isDownloadingTemplate !== null
                                        }
                                        className="font-bold text-blue-600 hover:underline cursor-pointer"
                                    >
                                        .xlsx
                                    </button>
                                    <span>/</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDownloadTemplate('csv')
                                        }
                                        disabled={
                                            isDownloadingTemplate !== null
                                        }
                                        className="font-bold text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
                                    >
                                        .csv
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Floating Validate Button */}
                        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
                            <Button
                                type="button"
                                onClick={() => handleUploadSubmit()}
                                disabled={!file || isValidating}
                                className={`h-11 px-6 rounded-full font-bold text-xs gap-2 transition-all duration-200 cursor-pointer shadow-lg ${
                                    file && !isValidating
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/25 ring-2 ring-white/30 dark:ring-slate-900/40 hover:scale-105 active:scale-95'
                                        : 'bg-white/95 dark:bg-[#161B26]/95 backdrop-blur-md border border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-80'
                                }`}
                            >
                                {isValidating ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Validating Spreadsheet...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Validate Spreadsheet</span>
                                        <Sparkles className="h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}

                {/* ================= STEP 2: FULL-SCREEN SPREADSHEET VALIDATION ================= */}
                {step === 2 && importResult && (
                    <div className="flex-1 flex flex-col min-h-0 bg-slate-50 dark:bg-[#0B0F17]">
                        {/* Summary Bar */}
                        <div className="shrink-0 bg-white dark:bg-[#161B26] border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                        Total:
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="font-mono text-xs font-bold px-2 py-0"
                                    >
                                        {importResult.total_processed} Rows
                                    </Badge>
                                </div>
                                <div className="h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                        ✓ {importResult.successful_count} Valid
                                    </span>
                                    {importResult.failed_count > 0 && (
                                        <span className="font-bold text-rose-600 dark:text-rose-400">
                                            ✕ {importResult.failed_count}{' '}
                                            Invalid
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Search and Tabs */}
                            <div className="flex items-center gap-2">
                                <div className="relative w-48 sm:w-60">
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                    <Input
                                        type="text"
                                        placeholder="Search vendor, stall..."
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        className="h-7 pl-8 text-xs bg-slate-50 dark:bg-slate-900 rounded-md"
                                    />
                                </div>

                                <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-900 p-0.5 text-[11px] font-bold">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('all')}
                                        className={`px-2.5 py-0.5 rounded-md transition-all cursor-pointer ${
                                            activeTab === 'all'
                                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                    >
                                        All ({importResult.total_processed})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTab('successful')
                                        }
                                        className={`px-2.5 py-0.5 rounded-md transition-all cursor-pointer ${
                                            activeTab === 'successful'
                                                ? 'bg-emerald-500 text-white shadow-2xs'
                                                : 'text-slate-500 hover:text-emerald-600'
                                        }`}
                                    >
                                        Valid ({importResult.successful_count})
                                    </button>
                                    {importResult.failed_count > 0 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveTab('failed')
                                            }
                                            className={`px-2.5 py-0.5 rounded-md transition-all cursor-pointer ${
                                                activeTab === 'failed'
                                                    ? 'bg-rose-500 text-white shadow-2xs'
                                                    : 'text-slate-500 hover:text-rose-600'
                                            }`}
                                        >
                                            Errors ({importResult.failed_count})
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Full-Width Compact Table */}
                        <div className="flex-1 min-h-0 overflow-auto px-4 py-2 pb-24">
                            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] overflow-hidden shadow-xs">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead className="bg-slate-100/90 dark:bg-slate-900/90 text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 backdrop-blur-md">
                                        <tr>
                                            <th className="py-2 px-3 w-14">
                                                Row
                                            </th>
                                            <th className="py-2 px-3">
                                                Vendor Name
                                            </th>
                                            <th className="py-2 px-3">
                                                Contact
                                            </th>
                                            <th className="py-2 px-3">
                                                Email / System ID
                                            </th>
                                            <th className="py-2 px-3">
                                                Section
                                            </th>
                                            <th className="py-2 px-3">
                                                Stall Allocation
                                            </th>
                                            <th className="py-2 px-3">
                                                LOI Status / Diagnostic
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {displayRecords.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="py-8 text-center text-slate-400"
                                                >
                                                    No records match the current
                                                    filter.
                                                </td>
                                            </tr>
                                        ) : (
                                            displayRecords.map((r, i) => (
                                                <tr
                                                    key={i}
                                                    className={`transition-colors ${
                                                        r.type === 'invalid'
                                                            ? 'bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-50/80 dark:hover:bg-rose-950/40'
                                                            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                                                    }`}
                                                >
                                                    <td className="py-1.5 px-3 font-mono font-bold text-slate-400 text-[11px]">
                                                        #{r.row}
                                                    </td>
                                                    <td className="py-1.5 px-3 font-bold text-slate-900 dark:text-white">
                                                        <div className="flex items-center gap-1.5">
                                                            <Avatar className="h-5 w-5">
                                                                <AvatarFallback className="text-[9px] bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 font-bold">
                                                                    {r.name
                                                                        .slice(
                                                                            0,
                                                                            2,
                                                                        )
                                                                        .toUpperCase()}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <span className="truncate max-w-xs">
                                                                {r.name}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-1.5 px-3 font-mono text-slate-600 dark:text-slate-300 text-[11px]">
                                                        {r.contact || 'None'}
                                                    </td>
                                                    <td className="py-1.5 px-3 font-mono text-slate-600 dark:text-slate-300 text-[11px]">
                                                        <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                                                            {r.email ||
                                                                'Auto ID'}
                                                        </span>
                                                    </td>
                                                    <td className="py-1.5 px-3">
                                                        {r.section ? (
                                                            <div className="flex flex-col">
                                                                <span className="font-semibold text-slate-800 dark:text-slate-200 text-[11px]">
                                                                    {r.section}
                                                                </span>
                                                                {r.establishment && (
                                                                    <span className="text-[10px] text-slate-400">
                                                                        {
                                                                            r.establishment
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : r.establishment ? (
                                                            <span className="text-slate-500 text-[11px]">
                                                                {
                                                                    r.establishment
                                                                }
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-400 font-mono text-[11px]">
                                                                —
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-1.5 px-3">
                                                        <Badge
                                                            className={`font-bold text-[10px] py-0 px-2 ${
                                                                r.stall &&
                                                                r.stall !==
                                                                    'None'
                                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300'
                                                                    : 'bg-slate-100 text-slate-500'
                                                            }`}
                                                        >
                                                            <Store className="h-2.5 w-2.5 mr-1 inline" />
                                                            {r.stall || 'None'}
                                                        </Badge>
                                                    </td>
                                                    <td className="py-1.5 px-3">
                                                        {r.type === 'valid' ? (
                                                            <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold text-[10px] py-0 px-2">
                                                                <ShieldCheck className="h-2.5 w-2.5 mr-1 inline text-emerald-600" />
                                                                {r.loi ||
                                                                    'Verified'}
                                                            </Badge>
                                                        ) : (
                                                            <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold text-[11px]">
                                                                <XCircle className="h-3 w-3 shrink-0" />
                                                                <span className="truncate max-w-sm">
                                                                    {r.reason}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Step 2 Floating Action Bar */}
                        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 bg-white/95 dark:bg-[#161B26]/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-full p-1.5 shadow-xl">
                            {importResult.failed_count > 0 &&
                                importResult.import_token && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            window.location.href = route(
                                                'market-supervisor.walk-in.export-failed',
                                                {
                                                    token: importResult.import_token,
                                                },
                                            );
                                        }}
                                        className="h-8 px-3 rounded-full text-xs font-semibold text-rose-600 hover:text-rose-700 border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                    >
                                        <Download className="h-3 w-3 mr-1" />
                                        Export Failed (
                                        {importResult.failed_count})
                                    </Button>
                                )}

                            <Button
                                type="button"
                                onClick={handleConfirmImport}
                                disabled={
                                    importResult.successful_count === 0 ||
                                    isConfirming
                                }
                                className="h-9 px-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                            >
                                {isConfirming ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                                        <span>Registering...</span>
                                    </>
                                ) : (
                                    <>
                                        <Check className="h-3.5 w-3.5 mr-1" />
                                        <span>
                                            Confirm & Register (
                                            {importResult.successful_count}{' '}
                                            Vendors)
                                        </span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}

                {/* ================= STEP 3: FULL-SCREEN ACCOUNTS & CREDENTIALS ================= */}
                {step === 3 && credentials && (
                    <div className="flex-1 flex flex-col min-h-0 bg-slate-50 dark:bg-[#0B0F17]">
                        {/* Header Banner */}
                        <div className="shrink-0 bg-emerald-50/80 dark:bg-emerald-950/30 border-b border-emerald-200/80 dark:border-emerald-800/60 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                                    <PartyPopper className="h-4 w-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                        Import Complete — Credential
                                        Distribution
                                    </h2>
                                    <p className="text-[11px] text-slate-500">
                                        {credentials.length} walk-in accounts
                                        registered and ready for handover.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="relative w-48 sm:w-56">
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                    <Input
                                        type="text"
                                        placeholder="Find vendor slip..."
                                        value={credentialSearch}
                                        onChange={(e) =>
                                            setCredentialSearch(e.target.value)
                                        }
                                        className="h-7 pl-8 text-xs bg-white dark:bg-slate-900 rounded-md"
                                    />
                                </div>
                                <Badge className="bg-emerald-600 text-white font-bold px-2.5 py-0.5 text-[11px]">
                                    {credentials.length} Slips
                                </Badge>
                            </div>
                        </div>

                        {/* Full-Width Grid of Credential Cards */}
                        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5">
                                {filteredCredentials.map((c, i) => (
                                    <div
                                        key={i}
                                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] p-3 shadow-xs space-y-2 text-xs"
                                    >
                                        <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-1.5">
                                            <div className="min-w-0">
                                                <h3 className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                                                    {c.full_name}
                                                </h3>
                                                <p className="text-[10px] text-slate-400 truncate">
                                                    {c.email ||
                                                        'Local System ID'}
                                                </p>
                                            </div>
                                            <Badge className="shrink-0 bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 font-bold text-[9px] py-0 px-1.5">
                                                {c.stall || 'Unassigned'}
                                            </Badge>
                                        </div>

                                        {/* Credentials Boxes */}
                                        <div className="space-y-1.5 font-mono text-[11px]">
                                            {/* Username */}
                                            <div className="flex items-center justify-between p-1.5 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                                                <span className="text-[9px] text-slate-400 font-sans uppercase font-bold">
                                                    User
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <span className="font-bold text-slate-800 dark:text-slate-200">
                                                        {c.username}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(
                                                                c.username,
                                                            );
                                                            toast.success(
                                                                `Copied: ${c.username}`,
                                                            );
                                                        }}
                                                        className="text-slate-400 hover:text-blue-600 cursor-pointer p-0.5"
                                                        title="Copy username"
                                                    >
                                                        <Copy className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Password */}
                                            <div className="flex items-center justify-between p-1.5 rounded-md bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/20">
                                                <span className="text-[9px] text-amber-700 dark:text-amber-400 font-sans uppercase font-bold">
                                                    Pass
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <span className="font-bold text-amber-800 dark:text-amber-300">
                                                        {c.default_password ||
                                                            'password12345'}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(
                                                                c.default_password ||
                                                                    'password12345',
                                                            );
                                                            toast.success(
                                                                'Copied temporary password',
                                                            );
                                                        }}
                                                        className="text-amber-600 hover:text-amber-800 cursor-pointer p-0.5"
                                                        title="Copy password"
                                                    >
                                                        <Copy className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card Footer */}
                                        <div className="flex items-center justify-between text-[10px] pt-0.5 text-slate-400 border-t border-slate-100 dark:border-slate-800">
                                            <span className="flex items-center gap-1">
                                                <Phone className="h-2.5 w-2.5" />
                                                {c.contact_number || 'No phone'}
                                            </span>
                                            <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase text-[9px]">
                                                {c.approval_status ||
                                                    'Approved'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Step 3 Footer Actions */}
                        <div className="shrink-0 bg-white dark:bg-[#161B26] border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2">
                            {batchTimestamp && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => {
                                        if (
                                            confirm(
                                                'Rollback this batch? All created accounts will be deleted and stalls returned to available.',
                                            )
                                        ) {
                                            router.post(
                                                route(
                                                    'market-supervisor.walk-in.rollback',
                                                ),
                                                { imported_at: batchTimestamp },
                                                {
                                                    onSuccess: () => {
                                                        toast.success(
                                                            'Batch rolled back successfully.',
                                                        );
                                                        onSuccess();
                                                        onClose();
                                                    },
                                                    onError: () =>
                                                        toast.error(
                                                            'Failed to rollback batch.',
                                                        ),
                                                },
                                            );
                                        }
                                    }}
                                    className="gap-1 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg h-8 px-2.5"
                                >
                                    <RotateCcw className="h-3 w-3" />
                                    <span>Rollback Batch</span>
                                </Button>
                            )}

                            <div className="flex items-center gap-2 ml-auto">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        window.location.href = route(
                                            'market-supervisor.walk-in.export-credentials',
                                        );
                                    }}
                                    className="h-8 px-3 rounded-lg text-xs font-bold gap-1"
                                >
                                    <Download className="h-3 w-3" />
                                    <span>Download CSV</span>
                                </Button>

                                <Button
                                    type="button"
                                    onClick={handlePrint}
                                    className="h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold gap-1 shadow-xs"
                                >
                                    <Printer className="h-3 w-3" />
                                    <span>Print Slips</span>
                                </Button>

                                <Button
                                    type="button"
                                    onClick={() => {
                                        onSuccess();
                                        onClose();
                                    }}
                                    className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white text-xs font-bold"
                                >
                                    Done
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
