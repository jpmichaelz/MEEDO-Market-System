import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Download,
    Eye,
    FileCode,
    FileText,
    Sparkles,
} from 'lucide-react';
import type { FormData } from '../../../Vendor/Letter-of-Intent/type';

interface Step3ReviewDownloadProps {
    data: FormData;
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
    setHasDownloaded,
    downloadedFormat,
    handleDownload,
}: Step3ReviewDownloadProps) {
    return (
        <div className="space-y-6">
            {hasDownloaded ? (
                /* Success & Next Steps Guide Screen */
                <div className="space-y-4 max-w-2xl mx-auto">
                    <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl p-5 shadow-sm text-center space-y-1.5 relative overflow-hidden">
                        <div className="inline-flex items-center justify-center h-10 w-10 rounded-full bg-white/20 text-white mb-0.5 backdrop-blur-md">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                            Na-download na ang imong Letter of Intent!
                        </h2>
                        <p className="text-xs text-emerald-100 max-w-md mx-auto">
                            Na-save na sa imong device ang file sa format nga{' '}
                            <strong className="uppercase bg-white/25 px-2 py-0.5 rounded text-white font-bold">
                                {downloadedFormat}
                            </strong>
                            .
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4 font-sans">
                        <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-3 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-emerald-600" />
                            Mga Steps human sa Pag-download (Unsa Ang Sunod Nga
                            Buhaton)
                        </h3>

                        <div className="space-y-5 pt-2">
                            {/* Step 1 */}
                            <div className="space-y-1.5 pb-4 border-b border-slate-100">
                                <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
                                    <span className="text-blue-600 font-extrabold">
                                        Step 1:
                                    </span>
                                    <span>
                                        Na-download na ang Sulat (File Saved)
                                    </span>
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-0.5">
                                    Na-save na ang LOI file sa Downloads folder
                                    sa imong computer o telepono.
                                </p>
                            </div>

                            {/* Step 2 */}
                            <div className="space-y-1.5 pb-4 border-b border-slate-100">
                                <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
                                    <span className="text-blue-600 font-extrabold">
                                        Step 2:
                                    </span>
                                    <span>
                                        Ipa-Approba ug Ipa-Pirma sa Municipal
                                        Mayor
                                    </span>
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-0.5">
                                    I-print ang kining sulat, ug dad-a kini sa
                                    buhatan sa Municipal Mayor alang sa pirma ug
                                    pormal nga pag-aproba.
                                </p>
                            </div>

                            {/* Step 3 */}
                            <div className="space-y-1.5 pb-4 border-b border-slate-100">
                                <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
                                    <span className="text-blue-600 font-extrabold">
                                        Step 3:
                                    </span>
                                    <span>
                                        Litratohi ang Na-aprobahan nga LOI (Take
                                        a Photo / Scan)
                                    </span>
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-0.5">
                                    Human mapirmahan sa Mayor, magkuha og
                                    klarong litrato o scan sa dokumento gamit
                                    ang imong telepono.
                                </p>
                            </div>

                            {/* Step 4 */}
                            <div className="space-y-1.5 pb-2">
                                <h4 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-1.5">
                                    <span className="text-blue-600 font-extrabold">
                                        Step 4:
                                    </span>
                                    <span>
                                        Mag-Register ug I-submit sa System
                                        (Register & Upload)
                                    </span>
                                </h4>
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-0.5">
                                    Adto sa Vendor Registration Page, i-create
                                    ang imong account ug i-upload ang litrato
                                    aron masugdan ang pag-proseso!
                                </p>
                            </div>
                        </div>

                        {/* Next Action Bar */}
                        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setHasDownloaded(false)}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2.5 text-xs transition-all"
                            >
                                <Download className="h-3.5 w-3.5 text-slate-500" />
                                <span>Download Again / Preview Document</span>
                            </button>

                            <Link
                                href="/register"
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 text-xs sm:text-sm shadow-md transition-all hover:scale-[1.01] focus-visible:outline-hidden"
                            >
                                <span>Proceed to Vendor Registration</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                /* Step 3: Format Choices + Live Letter Paper Preview Sheet */
                <div className="space-y-6">
                    {/* Header & Format Buttons Bar: 1 Column outer layout with 2 Column buttons */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/90 space-y-3">
                        <div>
                            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Eye className="h-5 w-5 text-blue-600" />
                                Step 3: Check Your Letter & Download
                            </h2>
                            <p className="text-xs text-slate-600 mt-0.5">
                                Pilia kung asa nga format nimo gustong
                                i-download ang imong letter:
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => handleDownload('pdf')}
                                disabled={isPrinting}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 text-xs sm:text-sm transition-all shadow-2xs disabled:opacity-50"
                            >
                                <FileText className="h-4 w-4" />
                                <span>
                                    {isPrinting && downloadedFormat === 'pdf'
                                        ? 'Downloading...'
                                        : 'Download PDF'}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleDownload('docx')}
                                disabled={isPrinting}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 text-xs sm:text-sm transition-all shadow-2xs disabled:opacity-50"
                            >
                                <FileCode className="h-4 w-4" />
                                <span>
                                    {isPrinting && downloadedFormat === 'docx'
                                        ? 'Downloading...'
                                        : 'Download Word (.docx)'}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Live A4 Document Sheet Preview */}
                    <div className="max-w-3xl mx-auto rounded-xl border border-slate-300 bg-white text-slate-900 p-6 sm:p-10 shadow-sm relative font-serif text-xs sm:text-sm leading-relaxed space-y-6">
                        {/* Header Logos & Title */}
                        <div className="flex items-center justify-between border-b border-slate-200 pb-5 font-sans gap-4">
                            <img
                                src="/Images/LGUlogo.png"
                                alt="LGU Logo"
                                className="h-12 sm:h-16 w-auto object-contain shrink-0"
                            />
                            <div className="text-center space-y-0.5 min-w-0 flex-1">
                                <p className="text-[10px] sm:text-xs uppercase tracking-widest text-slate-500 font-medium">
                                    Republic of the Philippines
                                </p>
                                <p className="font-bold text-slate-900 text-[11px] sm:text-xs uppercase">
                                    PROVINCE OF MISAMIS ORIENTAL
                                </p>
                                <p className="font-bold text-slate-900 text-xs sm:text-sm uppercase">
                                    MUNICIPALITY OF BALINGASAG
                                </p>
                                <p className="font-bold text-sm sm:text-base underline pt-1 text-slate-900 tracking-wider">
                                    LETTER OF INTENT
                                </p>
                            </div>
                            <img
                                src="/Images/MEEDOLogo.png"
                                alt="MEEDO Logo"
                                className="h-12 sm:h-16 w-auto object-contain shrink-0"
                            />
                        </div>

                        <div className="text-right text-xs text-slate-600 font-sans">
                            Date:{' '}
                            <span className="underline font-semibold">
                                {currentDateFormatted}
                            </span>
                        </div>

                        {/* Addressee Section */}
                        <div className="space-y-1 font-sans text-xs sm:text-sm">
                            <p className="font-bold text-slate-900">
                                HON. MUNICIPAL MAYOR
                            </p>
                            <p className="text-slate-700">
                                Office of the Municipal Mayor
                            </p>
                            <p className="text-slate-700">
                                Municipality of Balingasag
                            </p>
                            <p className="text-slate-700">
                                Balingasag, Misamis Oriental
                            </p>
                            <p className="font-semibold text-slate-900 pt-2 text-xs">
                                THRU: MUNICIPAL ECONOMIC ENTERPRISE DEVELOPMENT
                                OFFICER (MEEDO)
                            </p>
                        </div>

                        <div className="py-1">
                            <p className="font-bold text-xs sm:text-sm font-sans uppercase tracking-wider text-slate-900">
                                SUBJECT: APPLICATION TO LEASE MARKET STALL
                            </p>
                        </div>

                        {/* Formal Letter Body */}
                        <div className="text-slate-800 space-y-3 text-justify leading-relaxed whitespace-pre-line">
                            <p className="font-semibold">Honorable Mayor:</p>
                            <p>{loiGeneratedBody}</p>
                        </div>

                        {/* Side-by-Side Signature Row: Applicant on Left, Mayor on Right */}
                        <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 font-sans text-xs items-start">
                            {/* Left Column: Vendor / Applicant Signature */}
                            <div className="space-y-1">
                                <p className="text-slate-600">
                                    Very respectfully yours,
                                </p>
                                <div className="pt-10 border-b border-slate-400 w-44 sm:w-52"></div>
                                <p className="font-bold text-slate-900 text-xs uppercase pt-1">
                                    {data.recipient || 'APPLICANT NAME'}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                    Applicant Signature over Printed Name
                                </p>
                            </div>

                            {/* Right Column: Mayor Approval Signature */}
                            <div className="space-y-1">
                                <p className="text-slate-600">Approved by:</p>
                                <div className="pt-10 border-b border-slate-400 w-44 sm:w-52"></div>
                                <p className="font-bold text-slate-900 text-xs uppercase pt-1">
                                    HON. MUNICIPAL MAYOR
                                </p>
                                <p className="text-[10px] text-slate-500">
                                    Municipal Mayor
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
