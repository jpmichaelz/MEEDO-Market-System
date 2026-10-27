import { CheckCircle2, Eye, FileCode, FileText, Sparkles } from 'lucide-react';
import type { LoiFormData } from '@/types/loi-types';

interface Step3ReviewDownloadProps {
    data: LoiFormData;
    loiGeneratedBody: string;
    currentDateFormatted: string;
    isPrinting: boolean;
    hasDownloaded: boolean;
    setHasDownloaded: (val: boolean) => void;
    downloadedFormat: 'pdf' | 'docx';
    handleDownload: (format: 'pdf' | 'docx') => Promise<void>;
}

export default function Step3ReviewDownload({
    data,
    loiGeneratedBody,
    currentDateFormatted,
    isPrinting,
    hasDownloaded,
    downloadedFormat,
    handleDownload,
}: Step3ReviewDownloadProps) {
    const paperPreviewSheet = (
        <div className="rounded-xl sm:rounded-2xl border border-slate-300 bg-white text-slate-900 p-4 sm:p-8 shadow-xs font-serif text-xs sm:text-sm leading-relaxed space-y-4 sm:space-y-5">
            {/* Header Logos & Official Heading */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 sm:pb-4 font-sans gap-2 sm:gap-4">
                <img
                    src="/Images/LGUlogo-loi.png"
                    alt="LGU Logo"
                    className="h-12 sm:h-16 w-12 sm:w-16 object-contain shrink-0"
                />
                <div className="text-center space-y-0.5 min-w-0 flex-1">
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-medium">
                        Republic of the Philippines
                    </p>
                    <p className="font-bold text-slate-900 text-[10px] sm:text-xs uppercase">
                        PROVINCE OF MISAMIS ORIENTAL
                    </p>
                    <p className="font-bold text-slate-900 text-[11px] sm:text-xs uppercase">
                        MUNICIPALITY OF BALINGASAG
                    </p>
                    <p className="font-bold text-xs sm:text-sm underline pt-0.5 text-slate-900 tracking-wider">
                        LETTER OF INTENT
                    </p>
                </div>
                <img
                    src="/Images/MEEDOLogo-loi.png"
                    alt="MEEDO Logo"
                    className="h-12 sm:h-16 w-12 sm:w-16 object-contain shrink-0"
                />
            </div>

            {/* Date */}
            <div className="text-right text-xs text-slate-600 font-sans">
                Date:{' '}
                <span className="underline font-semibold">
                    {currentDateFormatted}
                </span>
            </div>

            {/* Addressee Section */}
            <div className="space-y-0.5 font-sans text-xs sm:text-sm">
                <p className="font-bold text-slate-900">HON. MUNICIPAL MAYOR</p>
                <p className="text-slate-700">Office of the Municipal Mayor</p>
                <p className="text-slate-700">Municipality of Balingasag</p>
                <p className="text-slate-700">Balingasag, Misamis Oriental</p>
                <p className="font-semibold text-slate-900 pt-1.5 text-xs">
                    THRU: MUNICIPAL ECONOMIC ENTERPRISE DEVELOPMENT OFFICER
                    (MEEDO)
                </p>
            </div>

            {/* Subject */}
            <div className="py-0.5 font-sans">
                <p className="font-bold text-xs sm:text-sm uppercase tracking-wide text-slate-900">
                    SUBJECT: APPLICATION TO LEASE MARKET STALL
                </p>
            </div>

            {/* Letter Body */}
            <div className="text-slate-800 space-y-2.5 text-justify leading-relaxed whitespace-pre-line">
                <p className="font-semibold">Honorable Mayor:</p>
                <p className="text-xs sm:text-sm">{loiGeneratedBody}</p>
            </div>

            {/* Applicant Signature Section */}
            <div className="pt-4 font-sans text-xs items-start">
                <div className="space-y-1">
                    <p className="text-slate-600">Very respectfully yours,</p>
                    <div className="pt-8 border-b border-slate-400 w-44 sm:w-52"></div>
                    <p className="font-bold text-slate-900 text-xs uppercase pt-1">
                        {data.recipient || 'APPLICANT NAME'}
                    </p>
                    <p className="text-[10px] text-slate-500">
                        Applicant Signature over Printed Name
                    </p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-5 max-w-2xl mx-auto">
            {hasDownloaded ? (
                /* Success & Next Steps Guide Screen */
                <div className="space-y-4 font-sans">
                    {/* Success Banner */}
                    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl sm:rounded-2xl p-4 sm:p-5 shadow-sm text-center space-y-1.5 relative overflow-hidden">
                        <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/20 text-white mb-0.5 backdrop-blur-md">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <h2 className="text-base sm:text-lg font-bold tracking-tight">
                            Letter of Intent Downloaded!
                        </h2>
                        <p className="text-xs text-emerald-100 max-w-sm mx-auto leading-relaxed">
                            Your letter has been saved to your device in{' '}
                            <strong className="uppercase bg-white/20 px-1.5 py-0.5 rounded font-bold text-white">
                                {downloadedFormat}
                            </strong>{' '}
                            format.
                        </p>
                    </div>

                    {/* Next Steps Card */}
                    <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3.5">
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>Next Steps to Complete Application</span>
                        </h3>

                        <div className="space-y-3 pt-1">
                            {/* Step 1 */}
                            <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold mt-0.5">
                                    1
                                </span>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                                        Check Your Downloaded File
                                    </h4>
                                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                                        The file is saved in your device's
                                        Downloads folder. You may print or keep
                                        a copy.
                                    </p>
                                </div>
                            </div>

                            {/* Step 2 */}
                            <div className="flex items-start gap-3 pb-3 border-b border-slate-100">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold mt-0.5">
                                    2
                                </span>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                                        Sign & Capture Document
                                    </h4>
                                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                                        Sign above your printed name, then take
                                        a clear photo or scan of the signed
                                        document.
                                    </p>
                                </div>
                            </div>

                            {/* Step 3 */}
                            <div className="flex items-start gap-3">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold mt-0.5">
                                    3
                                </span>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                                        Upload During Vendor Registration
                                    </h4>
                                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                                        Create your vendor account and upload
                                        your Letter of Intent to begin
                                        processing!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Preview Subheader with Format Options */}
                    <div className="bg-slate-50 p-3 sm:p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2">
                            <Eye className="h-4 w-4 text-blue-600 shrink-0" />
                            <div>
                                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                                    Letter of Intent Preview
                                </h4>
                                <p className="text-[11px] text-slate-500">
                                    Review the exact details included in your
                                    generated document
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handleDownload('pdf')}
                                disabled={isPrinting}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 active:scale-95 text-slate-700 transition-all cursor-pointer disabled:opacity-50"
                            >
                                <FileText className="h-3.5 w-3.5 text-blue-600" />
                                <span>PDF</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDownload('docx')}
                                disabled={isPrinting}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 active:scale-95 text-slate-700 transition-all cursor-pointer disabled:opacity-50"
                            >
                                <FileCode className="h-3.5 w-3.5 text-slate-600" />
                                <span>Word (.docx)</span>
                            </button>
                        </div>
                    </div>

                    {/* Live Letter Preview */}
                    {paperPreviewSheet}
                </div>
            ) : (
                /* Format Choices + Live Letter Paper Preview Sheet */
                <div className="space-y-4 font-sans">
                    {/* Header & Format Buttons */}
                    <div className="bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200 space-y-3">
                        <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2">
                            <Eye className="h-5 w-5 text-blue-600 shrink-0" />
                            <div>
                                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                                    Step 3: Review & Download Letter
                                </h2>
                                <p className="text-xs text-slate-600">
                                    Choose your preferred format to download
                                    your official letter:
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                            <button
                                type="button"
                                onClick={() => handleDownload('pdf')}
                                disabled={isPrinting}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold px-4 py-2.5 text-xs sm:text-sm transition-all duration-150 shadow-2xs hover:shadow-md disabled:opacity-50 min-h-[44px] cursor-pointer"
                            >
                                <FileText className="h-4 w-4" />
                                <span>
                                    {isPrinting && downloadedFormat === 'pdf'
                                        ? 'Generating PDF...'
                                        : 'Download PDF (Recommended)'}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleDownload('docx')}
                                disabled={isPrinting}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-800 hover:bg-slate-900 active:scale-[0.99] text-white font-semibold px-4 py-2.5 text-xs sm:text-sm transition-all duration-150 shadow-2xs hover:shadow-md disabled:opacity-50 min-h-[44px] cursor-pointer"
                            >
                                <FileCode className="h-4 w-4" />
                                <span>
                                    {isPrinting && downloadedFormat === 'docx'
                                        ? 'Generating Word...'
                                        : 'Download Word (.docx)'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Live Letter Preview */}
                    {paperPreviewSheet}
                </div>
            )}
        </div>
    );
}
