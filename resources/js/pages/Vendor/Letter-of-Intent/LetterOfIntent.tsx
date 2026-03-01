import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, useForm } from '@inertiajs/react';
import {
    CheckCircle,
    Clock,
    FileText,
    InfoIcon,
    Loader2, // Added missing import
    Printer,
    UploadCloud,
    XCircle,
} from 'lucide-react';
import { useRef, useState } from 'react';

export default function LetterOfIntentStatic() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [isPrinting, setIsPrinting] = useState(false); // Added missing state

    // Form for the generator
    const { data, setData } = useForm({
        recipient: '',
        address: '',
        subject: '',
        body: '',
    });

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

    const currentStatus =
        statusConfig[approvalStatus as keyof typeof statusConfig];

    // Added the handlePrint function logic
    const handlePrint = () => {
        setIsPrinting(true);

        const params = new URLSearchParams({
            recipient: data.recipient || '',
            address: data.address || '',
            subject: data.subject || '',
            body: data.body || '',
        });

        const url = `/vendor/letter-of-intent/download?${params.toString()}`;

        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = url;

        iframe.onload = () => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            setIsPrinting(false);
        };

        document.body.appendChild(iframe);
    };

    return (
        <AppSidebarLayout>
            <Head title="Letter of Intent" />

            <div className="h-full bg-slate-50 flex flex-col overflow-hidden">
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

                <div className="flex-1 overflow-y-auto p-6 lg:p-10">
                    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-6">
                        {/* LEFT SIDE: DIGITAL GENERATOR */}
                        <div className="flex flex-col space-y-6">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="bg-indigo-600 p-4 text-white">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/20 rounded-lg">
                                            <FileText size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold italic">
                                                LOI Digital Generator
                                            </h3>
                                            <p className="text-indigo-100 text-xs">
                                                Generate and print your LOI
                                                instantly.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 space-y-4">
                                    <div className="grid grid-cols-1 gap-5">
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                                Recipient Name
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Mayor Juan Dela Cruz"
                                                className="w-full mt-1 text-sm border border-gray-300 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all shadow-sm"
                                                onChange={(e) =>
                                                    setData(
                                                        'recipient',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                                Address
                                            </label>
                                            <input
                                                type="text"
                                                placeholder="e.g. City Hall, Makati City"
                                                className="w-full mt-1 text-sm border border-gray-300 rounded-xl p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all shadow-sm"
                                                onChange={(e) =>
                                                    setData(
                                                        'address',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
                                                Letter Content
                                            </label>
                                            <textarea
                                                placeholder="Write your formal intent here..."
                                                className="w-full mt-1 text-sm border border-gray-300 rounded-xl p-2.5 h-32 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all shadow-sm resize-none"
                                                onChange={(e) =>
                                                    setData(
                                                        'body',
                                                        e.target.value,
                                                    )
                                                }
                                            ></textarea>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={handlePrint}
                                            disabled={
                                                !data.recipient ||
                                                !data.body ||
                                                isPrinting
                                            }
                                            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg group ${
                                                !data.recipient ||
                                                !data.body ||
                                                isPrinting
                                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                                                    : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98] shadow-indigo-100'
                                            }`}
                                        >
                                            {isPrinting ? (
                                                <Loader2
                                                    size={18}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Printer
                                                    size={18}
                                                    className="group-hover:rotate-6 transition-transform"
                                                />
                                            )}
                                            {isPrinting
                                                ? 'Preparing PDF...'
                                                : 'Generate & Print PDF'}
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 italic bg-gray-50 p-2 rounded-lg">
                                        <span className="flex items-center gap-1">
                                            <InfoIcon size={14} /> Directly
                                            opens the print dialog window.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT SIDE: STATUS & UPLOAD */}
                        <div className="flex flex-col space-y-6">
                            <div
                                className={`p-5 rounded-2xl border-2 shadow-sm transition-all ${currentStatus.color}`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    {currentStatus.icon}
                                    <h3 className="font-bold uppercase tracking-wider text-xs">
                                        {currentStatus.label}
                                    </h3>
                                </div>
                                <p className="text-sm font-medium opacity-90 leading-snug">
                                    {currentStatus.message}
                                </p>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col">
                                <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <UploadCloud
                                        size={18}
                                        className="text-indigo-600"
                                    />{' '}
                                    Submit Signed LOI
                                </h3>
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
                                <div
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="group border-2 border-dashed border-gray-100 rounded-2xl py-16 px-4 text-center hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer flex flex-col items-center justify-center bg-gray-50/50"
                                >
                                    <div className="bg-white w-14 h-14 rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-gray-100">
                                        <UploadCloud className="h-6 w-6 text-indigo-600" />
                                    </div>
                                    {fileName ? (
                                        <div className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50 px-4 py-2 rounded-full text-xs">
                                            <CheckCircle size={14} /> {fileName}
                                        </div>
                                    ) : (
                                        <>
                                            <span className="block text-sm font-bold text-gray-700">
                                                Drop your signed file here
                                            </span>
                                            <span className="mt-1 block text-[10px] text-gray-400 uppercase tracking-widest font-semibold">
                                                PDF, PNG, JPG (Max 5MB)
                                            </span>
                                        </>
                                    )}
                                </div>
                                <button
                                    disabled={!fileName}
                                    className={`mt-6 w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all ${fileName ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200' : 'bg-gray-200 cursor-not-allowed'}`}
                                >
                                    Confirm Submission
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
