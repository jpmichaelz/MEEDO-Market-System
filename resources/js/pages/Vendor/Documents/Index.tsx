import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Download,
    ExternalLink,
    FileCheck,
    FileText,
    History,
    UploadCloud,
    XCircle,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

interface DocumentRecord {
    loi_id: number;
    file_name: string;
    file_path: string;
    file_size: number;
    formatted_size: string;
    is_pdf: boolean;
    approval_status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    rejection_reason?: string | null;
    reviewer_name?: string | null;
    review_date?: string | null;
    submitted_at?: string | null;
    file_url: string;
    download_url: string;
}

interface VendorProfile {
    vendor_id?: number;
    full_name?: string;
    email?: string;
    contact_number?: string;
    approval_status?: string;
    account_status?: string;
    record_source?: string;
    supervisor_name?: string | null;
}

interface DocumentsIndexProps {
    vendor: VendorProfile;
    primaryDocument: DocumentRecord | null;
    history: DocumentRecord[];
    hasSubmitted: boolean;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
    { title: 'My Documents', href: '/vendor/documents' },
];

export default function DocumentsIndex({
    vendor,
    primaryDocument,
    history = [],
    hasSubmitted,
}: DocumentsIndexProps) {
    const [reuploadModalOpen, setReuploadModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isApproved =
        primaryDocument?.approval_status === 'approved' ||
        vendor.approval_status === 'approved';
    const isRejected = primaryDocument?.approval_status === 'rejected';

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 10 * 1024 * 1024) {
                toast.error('File exceeds 10MB limit. Please upload a smaller file.');
                return;
            }
            setSelectedFile(file);
        }
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) {
            toast.error('Please select a file to upload.');
            return;
        }

        const formData = new FormData();
        formData.append('file', selectedFile);

        setIsUploading(true);
        router.post('/vendor/letter-of-intent/upload', formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Letter of Intent submitted successfully.');
                setReuploadModalOpen(false);
                setSelectedFile(null);
            },
            onError: (errors) => {
                const message =
                    errors.file ||
                    errors.message ||
                    'Failed to submit document. Please check the file requirements.';
                toast.error(message as string);
            },
            onFinish: () => {
                setIsUploading(false);
            },
        });
    };

    return (
        <>
            <Head title="My Documents - Letter of Intent" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-24 sm:pb-16">
                <div className="mx-auto max-w-[1400px] space-y-3 sm:space-y-4">
                    {/* Main Container Card */}
                    <div className="bg-white dark:bg-[#111622] rounded-xl sm:rounded-2xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4 transition-colors duration-300">

                        {/* Streamlined Header Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 shrink-0">
                                    <FileCheck className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                            Letter of Intent (LOI)
                                        </h1>
                                        {/* Status Pill */}
                                        {isApproved ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                <CheckCircle2 className="w-3 h-3" />
                                                Verified & Approved
                                            </span>
                                        ) : isRejected ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/80 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                                                <XCircle className="w-3 h-3" />
                                                Needs Revision
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                                <Clock className="w-3 h-3" />
                                                Under Review
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        Official letter of intent submitted for municipal market stall leasing.
                                    </p>
                                </div>
                            </div>

                            {/* Header Actions */}
                            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                                {isRejected && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => setReuploadModalOpen(true)}
                                        className="h-8.5 text-xs font-bold px-3 gap-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer shadow-xs"
                                    >
                                        <UploadCloud className="w-3.5 h-3.5" />
                                        <span>Re-upload LOI</span>
                                    </Button>
                                )}
                                {primaryDocument && (
                                    <>
                                        <a
                                            href={primaryDocument.file_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8.5 text-xs font-semibold px-3 gap-1.5 cursor-pointer rounded-lg border-slate-300 dark:border-slate-700"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5" />
                                                <span>Open</span>
                                            </Button>
                                        </a>
                                        <a href={primaryDocument.download_url}>
                                            <Button
                                                size="sm"
                                                className="h-8.5 text-xs font-bold px-3.5 gap-1.5 cursor-pointer rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-2xs"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>Download</span>
                                            </Button>
                                        </a>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Rejection Alert Banner (Only when rejected) */}
                        {isRejected && primaryDocument?.rejection_reason && (
                            <div className="p-3.5 sm:p-4 rounded-xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 shadow-2xs flex items-start gap-2.5">
                                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                <div className="min-w-0 flex-1">
                                    <h3 className="text-xs font-bold text-rose-900 dark:text-rose-200">
                                        Reviewer Feedback / Rejection Reason
                                    </h3>
                                    <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-300 leading-relaxed font-medium">
                                        {primaryDocument.rejection_reason}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Primary Document Viewing Area */}
                        {primaryDocument ? (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 overflow-hidden shadow-xs">
                                {/* Inspection File Info Header */}
                                <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2 min-w-0 text-slate-700 dark:text-slate-300">
                                        <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                                        <span className="font-semibold truncate">
                                            {primaryDocument.file_name}
                                        </span>
                                        <span className="text-slate-400">•</span>
                                        <span className="font-mono text-slate-500 dark:text-slate-400">
                                            {primaryDocument.formatted_size}
                                        </span>
                                    </div>
                                    <div className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 hidden sm:block">
                                        Submitted on {primaryDocument.submitted_at || '—'}
                                        {primaryDocument.reviewer_name && ` • Verified by ${primaryDocument.reviewer_name}`}
                                    </div>
                                </div>

                                {/* Viewer Canvas */}
                                <div className="p-3 sm:p-5 bg-slate-200/60 dark:bg-slate-950/60 flex items-center justify-center">
                                    {primaryDocument.is_pdf ? (
                                        <div className="w-full flex flex-col items-center gap-2.5">
                                            {/* Mobile view fallback card for PDF */}
                                            <div className="sm:hidden w-full bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-300/80 dark:border-slate-800 text-center space-y-3 shadow-xs">
                                                <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
                                                    <FileText className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-xs text-slate-900 dark:text-white truncate">
                                                        {primaryDocument.file_name}
                                                    </h3>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                        PDF Document • {primaryDocument.formatted_size}
                                                    </p>
                                                </div>
                                                <a
                                                    href={primaryDocument.file_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="w-full block pt-1"
                                                >
                                                    <Button className="w-full h-9 text-xs font-bold gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs cursor-pointer">
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                        Preview PDF in New Tab
                                                    </Button>
                                                </a>
                                            </div>

                                            {/* Desktop embedded full PDF frame */}
                                            <div className="hidden sm:block w-full h-[680px] rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-800 bg-white shadow-md">
                                                <iframe
                                                    src={`${primaryDocument.file_url}#toolbar=0&navpanes=0`}
                                                    title="Letter of Intent Document"
                                                    className="w-full h-full border-0"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 max-w-3xl w-full">
                                            <a
                                                href={primaryDocument.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="relative group rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-700 bg-white shadow-md block w-full transition-transform duration-200 active:scale-[0.99] cursor-pointer"
                                            >
                                                <img
                                                    src={primaryDocument.file_url}
                                                    alt="Letter of Intent Document"
                                                    className="max-h-[420px] sm:max-h-[620px] w-auto max-w-full object-contain mx-auto"
                                                />
                                                <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <span className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold shadow-md flex items-center gap-1.5">
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                        Open in New Tab
                                                    </span>
                                                </div>
                                            </a>
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                                Click document image to view full resolution in a new tab
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-8 sm:p-12 text-center bg-slate-50/50 dark:bg-slate-900/30">
                                <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
                                    <FileText className="w-6 h-6" />
                                </div>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    No Letter of Intent Submitted
                                </h3>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                                    You have not uploaded a Letter of Intent yet. You can upload a signed document or generate one using the wizard.
                                </p>
                                <div className="mt-4 flex items-center justify-center gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => setReuploadModalOpen(true)}
                                        className="h-8.5 px-3.5 text-xs font-bold gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs cursor-pointer"
                                    >
                                        <UploadCloud className="w-4 h-4" />
                                        <span>Upload Document</span>
                                    </Button>
                                    <a href="/loi-wizard">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            className="h-8.5 px-3 text-xs font-semibold rounded-lg cursor-pointer"
                                        >
                                            Use Generator Wizard
                                        </Button>
                                    </a>
                                </div>
                            </div>
                        )}

                        {/* Submission History Section (Only if previous versions exist) */}
                        {history.length > 0 && (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-3">
                                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
                                    <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <h3>Previous Submissions</h3>
                                </div>

                                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                                    <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                                        <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                                            <tr>
                                                <th scope="col" className="px-3.5 py-2.5">File Name</th>
                                                <th scope="col" className="px-3.5 py-2.5">Size</th>
                                                <th scope="col" className="px-3.5 py-2.5">Submitted At</th>
                                                <th scope="col" className="px-3.5 py-2.5">Status</th>
                                                <th scope="col" className="px-3.5 py-2.5 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                            {history.map((doc) => (
                                                <tr
                                                    key={doc.loi_id}
                                                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                                >
                                                    <td className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-slate-100">
                                                        {doc.file_name}
                                                    </td>
                                                    <td className="px-3.5 py-2.5">{doc.formatted_size}</td>
                                                    <td className="px-3.5 py-2.5">{doc.submitted_at || '—'}</td>
                                                    <td className="px-3.5 py-2.5">
                                                        <span className="capitalize font-semibold text-[11px]">
                                                            {doc.approval_status}
                                                        </span>
                                                    </td>
                                                    <td className="px-3.5 py-2.5 text-right">
                                                        <a
                                                            href={doc.file_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-7 px-2 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 cursor-pointer gap-1"
                                                            >
                                                                <ExternalLink className="w-3 h-3" />
                                                                Preview
                                                            </Button>
                                                        </a>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Re-upload / Upload LOI Dialog */}
            <Dialog open={reuploadModalOpen} onOpenChange={setReuploadModalOpen}>
                <DialogContent className="max-w-md p-5 rounded-2xl bg-white dark:bg-[#111622] border-slate-200 dark:border-slate-800">
                    <DialogHeader>
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <UploadCloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            <span>Upload Letter of Intent</span>
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            Upload a signed PDF document or clear photo/scan (JPG, PNG) of your Letter of Intent.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleUploadSubmit} className="space-y-4 pt-2">
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 rounded-xl p-5 text-center cursor-pointer bg-slate-50 dark:bg-slate-900/50 transition-colors"
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleFileSelect}
                                className="hidden"
                            />
                            <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center mb-2">
                                <FileText className="w-5 h-5" />
                            </div>
                            {selectedFile ? (
                                <div>
                                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                        {selectedFile.name}
                                    </p>
                                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to submit
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Click to browse or drag & drop file
                                    </p>
                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                        PDF, PNG, JPG up to 10MB
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Need to generate a new LOI?</span>
                            <a
                                href="/loi-wizard"
                                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                            >
                                Open LOI Wizard →
                            </a>
                        </div>

                        <DialogFooter className="gap-2 sm:gap-0 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setReuploadModalOpen(false);
                                    setSelectedFile(null);
                                }}
                                disabled={isUploading}
                                className="h-8 text-xs cursor-pointer rounded-lg"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={!selectedFile || isUploading}
                                className="h-8 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer"
                            >
                                {isUploading ? 'Uploading...' : 'Submit Document'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

DocumentsIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
