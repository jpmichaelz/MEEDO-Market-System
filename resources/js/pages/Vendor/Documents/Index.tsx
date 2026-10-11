import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    Download,
    ExternalLink,
    FileCheck,
    FileCheck2,
    FileText,
    History,
    ShieldCheck,
} from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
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
    record_source?: string;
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
    const isApproved =
        primaryDocument?.approval_status === 'approved' ||
        vendor.approval_status === 'approved';
    const isRejected = primaryDocument?.approval_status === 'rejected';

    return (
        <>
            <Head title="My Documents - Letter of Intent" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300 pb-24 sm:pb-16">
                <div className="mx-auto max-w-[1600px] space-y-2.5 sm:space-y-3">
                    {/* Master Card Wrapper: consistent with RentalApplication and Billing pages */}
                    <div className="bg-white dark:bg-[#111622] rounded-xl sm:rounded-2xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] border border-slate-200 dark:border-slate-800 p-3 sm:p-4 space-y-3 transition-colors duration-300">

                        {/* Header: Rich Blue Gradient Theme matching Rental Applications header */}
                        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-xl p-3.5 sm:p-4 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] border border-blue-500/30 relative overflow-hidden">
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="flex h-9.5 w-9.5 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md text-white border border-white/20 shadow-sm shrink-0">
                                    <FileCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                                        My Submitted Documents
                                    </h1>
                                    <p className="text-xs text-blue-100/90 mt-0.5">
                                        View your submitted Letter of Intent (LOI) and verification details.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Stats Grid: Styled matching ApplicationStats cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                            {/* Card 1: Verification Status */}
                            <div className="relative bg-blue-100/60 dark:bg-blue-950/40 p-2.5 sm:p-3 rounded-xl border border-blue-300/90 dark:border-blue-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600 rounded-t-xl" />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                                        LOI Status
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/50 shadow-2xs shrink-0">
                                        <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <p className="text-sm sm:text-base font-black text-blue-950 dark:white capitalize truncate">
                                        {isApproved ? 'Verified' : isRejected ? 'Rejected' : 'Pending'}
                                    </p>
                                    <span className="text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 truncate">
                                        {isApproved ? 'Approved' : isRejected ? 'Needs Fix' : 'In Review'}
                                    </span>
                                </div>
                            </div>

                            {/* Card 2: Document Type */}
                            <div className="relative bg-indigo-100/60 dark:bg-indigo-950/40 p-2.5 sm:p-3 rounded-xl border border-indigo-300/90 dark:border-indigo-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-600 rounded-t-xl" />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-200 truncate">
                                        Document
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-indigo-200/80 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300/70 dark:border-indigo-800/50 shadow-2xs shrink-0">
                                        <FileCheck2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <p className="text-sm sm:text-base font-black text-indigo-950 dark:text-white truncate">
                                        Letter of Intent
                                    </p>
                                    <span className="text-[10px] sm:text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 truncate">
                                        Primary
                                    </span>
                                </div>
                            </div>

                            {/* Card 3: File Format & Size */}
                            <div className="relative bg-emerald-100/60 dark:bg-emerald-950/40 p-2.5 sm:p-3 rounded-xl border border-emerald-300/90 dark:border-emerald-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl" />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                                        File Details
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                                        <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <p className="text-sm sm:text-base font-black font-mono text-emerald-950 dark:text-emerald-100">
                                        {primaryDocument?.formatted_size || '—'}
                                    </p>
                                    <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 truncate">
                                        {primaryDocument?.is_pdf ? 'PDF Format' : 'Image File'}
                                    </span>
                                </div>
                            </div>

                            {/* Card 4: Submission Date */}
                            <div className="relative bg-amber-100/60 dark:bg-amber-950/40 p-2.5 sm:p-3 rounded-xl border border-amber-300/90 dark:border-amber-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500 rounded-t-xl" />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-950 dark:text-amber-200 truncate">
                                        Submitted On
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50 shadow-2xs shrink-0">
                                        <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <p className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100 truncate">
                                        {primaryDocument?.submitted_at || '—'}
                                    </p>
                                    <span className="text-[10px] sm:text-[11px] font-semibold text-amber-800 dark:text-amber-300 truncate">
                                        Record
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Rejection Alert Banner (if applicable) */}
                        {isRejected && primaryDocument?.rejection_reason && (
                            <div className="p-3.5 sm:p-4 rounded-xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 shadow-2xs flex items-start gap-2.5">
                                <AlertCircle className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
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

                        {/* Main Document Inspection Container */}
                        {primaryDocument ? (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 overflow-hidden shadow-xs">
                                {/* Inspection Toolbar Header */}
                                <div className="px-3.5 py-3 sm:px-4 sm:py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                            <FileText className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                                                {primaryDocument.file_name}
                                            </h2>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                <span>{primaryDocument.formatted_size}</span>
                                                <span className="mx-1.5">•</span>
                                                <span>{primaryDocument.is_pdf ? 'PDF File' : 'Image'}</span>
                                                {primaryDocument.reviewer_name && (
                                                    <>
                                                        <span className="mx-1.5">•</span>
                                                        <span>Reviewed by {primaryDocument.reviewer_name}</span>
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action toolbar: Download */}
                                    <div className="self-end sm:self-auto">
                                        <a href={primaryDocument.download_url}>
                                            <Button
                                                size="sm"
                                                className="h-8 text-xs font-bold px-3.5 gap-1.5 cursor-pointer rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-2xs"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>Download</span>
                                            </Button>
                                        </a>
                                    </div>
                                </div>

                                {/* Viewing Stage */}
                                <div className="p-3 sm:p-5 bg-slate-200/70 dark:bg-slate-950/70 flex items-center justify-center">
                                    {primaryDocument.is_pdf ? (
                                        <div className="w-full flex flex-col items-center gap-2.5">
                                            {/* Mobile view for PDF */}
                                            <div className="sm:hidden w-full bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-300/80 dark:border-slate-800 text-center space-y-3 shadow-xs">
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
                                                <div className="pt-1">
                                                    <a
                                                        href={primaryDocument.file_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="w-full"
                                                    >
                                                        <Button
                                                            className="w-full h-9 text-xs font-bold gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-xs cursor-pointer"
                                                        >
                                                            <ExternalLink className="w-3.5 h-3.5" />
                                                            Preview in New Tab
                                                        </Button>
                                                    </a>
                                                </div>
                                            </div>

                                            {/* Desktop embedded PDF */}
                                            <div className="hidden sm:block w-full h-[620px] rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-800 bg-white shadow-md">
                                                <iframe
                                                    src={`${primaryDocument.file_url}#toolbar=0&navpanes=0`}
                                                    title="Submitted Letter of Intent PDF"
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
                                                    alt="Submitted Letter of Intent"
                                                    className="max-h-[380px] sm:max-h-[580px] w-auto max-w-full object-contain mx-auto"
                                                />
                                                <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <span className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white text-xs font-bold shadow-md flex items-center gap-1.5">
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                        Open in New Tab
                                                    </span>
                                                </div>
                                            </a>
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                                Click document image to open in new tab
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
                                    No Letter of Intent Found
                                </h3>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                                    You do not have an active uploaded Letter of Intent recorded on this account.
                                </p>
                            </div>
                        )}

                        {/* Submission History Section */}
                        {history.length > 0 && (
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-3">
                                <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
                                    <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <h3>Previous Submissions</h3>
                                </div>

                                {/* Mobile cards */}
                                <div className="sm:hidden space-y-2">
                                    {history.map((doc) => (
                                        <div
                                            key={doc.loi_id}
                                            className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2.5"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                                    {doc.file_name}
                                                </p>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                    {doc.formatted_size} • {doc.submitted_at || '—'}
                                                </p>
                                            </div>
                                            <a
                                                href={doc.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="shrink-0"
                                            >
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 px-2.5 text-xs text-blue-600 dark:text-blue-400 rounded-md gap-1"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                    Preview
                                                </Button>
                                            </a>
                                        </div>
                                    ))}
                                </div>

                                {/* Desktop Table */}
                                <div className="hidden sm:block overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                                    <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                                        <thead className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                                            <tr>
                                                <th className="px-3.5 py-2.5">File Name</th>
                                                <th className="px-3.5 py-2.5">Size</th>
                                                <th className="px-3.5 py-2.5">Submitted At</th>
                                                <th className="px-3.5 py-2.5">Status</th>
                                                <th className="px-3.5 py-2.5 text-right">Action</th>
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
        </>
    );
}

DocumentsIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
