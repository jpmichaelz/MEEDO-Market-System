import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import {
    CheckCircle,
    Clock,
    File,
    FileText,
    Info,
    UploadCloud,
    XCircle,
} from 'lucide-react';
import { useRef, useState } from 'react';

export default function LetterOfIntentStatic() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const approvalStatus = 'pending';

    const statusConfig = {
        pending: {
            color: 'bg-amber-50 text-amber-700 border-amber-200',
            icon: <Clock size={18} className="animate-pulse" />,
            label: 'Pending Review',
            message:
                'Your document is currently being verified by your supervisor.',
        },
        approved: {
            color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            icon: <CheckCircle size={18} />,
            label: 'Approved',
            message: 'Your Letter of Intent has been accepted.',
        },
        rejected: {
            color: 'bg-rose-50 text-rose-700 border-rose-200',
            icon: <XCircle size={18} />,
            label: 'Rejected',
            message:
                'There was an issue with your submission. Please re-upload.',
        },
    };

    const currentStatus = statusConfig[approvalStatus];

    return (
        <AppSidebarLayout>
            <Head title="Upload Letter of Intent" />

            {/* Change h-screen to h-full to avoid double scrollbars from AppSidebarLayout */}
            <div className="h-full bg-slate-50 flex flex-col overflow-hidden">
                {/* Header Section */}
                <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                            <FileText size={20} className="text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-sm font-semibold text-gray-900 leading-none">
                                Letter of Intent
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">
                                Application Documents / LOI Submission
                            </p>
                        </div>
                    </div>
                </header>

                {/* Main Content: Removed overflow-y-auto to kill the inner scrollbar */}
                <div className="flex-1 flex items-start justify-center p-6 lg:p-10">
                    <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                        {/* Left Side: Context & Status */}
                        <div className="flex flex-col space-y-5">
                            <div>
                                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight leading-tight">
                                    Letter of{' '}
                                    <span className="text-indigo-600">
                                        Intent
                                    </span>
                                </h1>
                                <p className="mt-3 text-base text-gray-600 leading-relaxed">
                                    To finalize your application, please provide
                                    the signed LOI document approved by the
                                    Mayor's Office.
                                </p>
                            </div>

                            <div
                                className={`p-4 rounded-xl border-2 shadow-sm transition-all ${currentStatus.color}`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    {currentStatus.icon}
                                    <h3 className="font-bold uppercase tracking-wider text-xs">
                                        {currentStatus.label}
                                    </h3>
                                </div>
                                <p className="text-sm font-medium opacity-80 leading-snug">
                                    {currentStatus.message}
                                </p>
                            </div>

                            <div className="flex items-start gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                                <Info
                                    size={18}
                                    className="text-blue-500 shrink-0 mt-0.5"
                                />
                                <p className="text-xs text-blue-700 italic">
                                    Note: High-quality scans or clear photos are
                                    preferred.
                                </p>
                            </div>
                        </div>

                        {/* Right Side: Upload Card */}
                        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-gray-100 p-6 flex flex-col">
                            <input
                                type="file"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={(e) =>
                                    setFileName(
                                        e.target.files?.[0]?.name || null,
                                    )
                                }
                                accept=".pdf,.jpg,.jpeg,.png"
                            />

                            {/* Reduced py-12 to py-8 to ensure the card fits smaller screens */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="group border-2 border-dashed border-gray-100 rounded-xl py-8 px-4 text-center hover:border-indigo-300 hover:bg-indigo-50/20 transition-all cursor-pointer flex flex-col items-center justify-center"
                            >
                                <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                                    <UploadCloud className="h-8 w-8 text-indigo-600" />
                                </div>

                                {fileName ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50 px-3 py-1.5 rounded-lg text-sm">
                                            <File size={16} />
                                            <span className="truncate max-w-[150px]">
                                                {fileName}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <span className="block text-lg font-bold text-gray-900">
                                            Select Document
                                        </span>
                                        <span className="mt-1 block text-xs text-gray-400">
                                            PDF, PNG, or JPG
                                        </span>
                                    </>
                                )}
                            </div>

                            <div className="mt-6 space-y-2">
                                <button
                                    disabled={!fileName}
                                    className={`w-full py-3 rounded-lg font-bold text-white shadow-md transition-all ${
                                        fileName
                                            ? 'bg-indigo-600 hover:bg-indigo-700'
                                            : 'bg-gray-200 cursor-not-allowed'
                                    }`}
                                >
                                    Upload & Submit
                                </button>
                                <button
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="w-full py-2 text-gray-400 font-semibold hover:text-indigo-600 text-xs"
                                >
                                    Browse Files
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
