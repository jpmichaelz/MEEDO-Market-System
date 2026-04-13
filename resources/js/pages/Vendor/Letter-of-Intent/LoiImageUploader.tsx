import {
    CheckCircle,
    Clock,
    Eye,
    FileText,
    Loader2,
    RefreshCw,
    UploadCloud,
    XCircle,
} from 'lucide-react';

interface LetterOfIntentData {
    loi_id: number;
    approval_status: 'pending' | 'approved' | 'rejected';
    file_name: string;
    file_size: number;
    image_url?: string;
    review_date?: string;
    reviewed_by?: string;
}

interface LoiImageUploaderProps {
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    fileName: string | null;
    selectedFile: File | null;
    isUploading: boolean;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onFileUpload: () => void;
    onResubmit?: () => void;
    currentLoi: LetterOfIntentData | null;
    isLoading: boolean;
    vendorApprovalStatus: 'pending' | 'approved' | 'rejected';
}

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
        message:
            'Your vendor account has been approved! You can now access the rental application form from the sidebar.',
    },
    rejected: {
        color: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: <XCircle size={18} />,
        label: 'Rejected',
        message: 'There was an issue with your submission. Please re-upload.',
    },
};

export default function LoiImageUploader({
    fileInputRef,
    fileName,
    selectedFile,
    isUploading,
    onFileChange,
    onFileUpload,
    onResubmit,
    currentLoi,
    isLoading,
    vendorApprovalStatus,
}: LoiImageUploaderProps) {
    // Show loading state
    if (isLoading) {
        return (
            <div className="flex flex-col space-y-6">
                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-2xl shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-6 flex flex-col backdrop-blur-sm transition-colors duration-300">
                    <div className="flex items-center justify-center py-12">
                        <Loader2
                            size={24}
                            className="animate-spin text-gray-400"
                        />
                    </div>
                </div>
            </div>
        );
    }

    // If there's an existing LOI, show status based on vendor approval status
    if (currentLoi) {
        const currentStatus =
            statusConfig[vendorApprovalStatus] || statusConfig.pending;

        const handleViewUploaded = () => {
            if (!currentLoi.image_url) return;
            window.open(currentLoi.image_url, '_blank', 'noopener,noreferrer');
        };

        return (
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

                    <p className="text-sm font-medium opacity-90 leading-snug mb-3">
                        {currentStatus.message}
                    </p>

                    <div className="flex items-center gap-2 text-xs opacity-75">
                        <FileText size={14} />
                        <span>{currentLoi.file_name}</span>
                        <span>•</span>
                        <span>
                            {(currentLoi.file_size / 1024 / 1024).toFixed(2)} MB
                        </span>
                    </div>

                    {currentLoi.review_date && (
                        <div className="text-xs opacity-75 mt-2">
                            Reviewed on:{' '}
                            {new Date(
                                currentLoi.review_date,
                            ).toLocaleDateString()}
                        </div>
                    )}

                    <div className="flex gap-2 mt-3">
                        <button
                            type="button"
                            onClick={handleViewUploaded}
                            disabled={!currentLoi.image_url}
                            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                                currentLoi.image_url
                                    ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:border-blue-700 cursor-pointer'
                                    : 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-60'
                            }`}
                        >
                            <Eye size={14} />
                            View uploaded file
                        </button>

                        {vendorApprovalStatus === 'rejected' && onResubmit && (
                            <button
                                type="button"
                                onClick={onResubmit}
                                className="inline-flex items-center gap-2 rounded-lg border border-orange-600 bg-orange-600 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-700 hover:border-orange-700 transition-all cursor-pointer"
                            >
                                <RefreshCw size={14} />
                                Resubmit Document
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Show upload form for new submissions
    const approvalStatus = 'pending';
    const currentStatus =
        statusConfig[approvalStatus as keyof typeof statusConfig];

    const handleViewSelected = () => {
        if (!selectedFile) return;
        const url = URL.createObjectURL(selectedFile);
        window.open(url, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
    };

    return (
        <>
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

                <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-2xl shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-6 flex flex-col backdrop-blur-sm transition-colors duration-300">
                    <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <UploadCloud size={18} className="text-indigo-600" />{' '}
                        Submit Signed Letter Of Intent
                    </h3>

                    <input
                        type="file"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={onFileChange}
                        accept=".pdf,.jpg,.jpeg,.png"
                    />

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="group border-2 border-dashed border-slate-200/50 dark:border-gray-700/50 rounded-2xl py-16 px-4 text-center hover:border-indigo-300 hover:bg-indigo-50/30 transition-all cursor-pointer flex flex-col items-center justify-center bg-slate-100/50 dark:bg-gray-800/50"
                    >
                        <div className="bg-white dark:bg-gray-900 w-14 h-14 rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-slate-200/50 dark:border-gray-700/50">
                            <UploadCloud className="h-6 w-6 text-indigo-600" />
                        </div>

                        {fileName ? (
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 text-indigo-600 font-bold bg-indigo-50/80 dark:bg-indigo-900/20 px-4 py-2 rounded-full text-xs border border-indigo-200/30 dark:border-indigo-800/30 transition-colors duration-300">
                                    <CheckCircle size={14} /> {fileName}
                                </div>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleViewSelected();
                                    }}
                                    disabled={!selectedFile}
                                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-bold transition-all ${
                                        selectedFile
                                            ? 'border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
                                            : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    <Eye size={14} />
                                    View
                                </button>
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
                        disabled={!fileName || isUploading}
                        onClick={onFileUpload}
                        className={`mt-6 w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                            fileName && !isUploading
                                ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
                                : 'bg-gray-200 cursor-not-allowed'
                        }`}
                    >
                        {isUploading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Uploading...
                            </>
                        ) : (
                            'Confirm Submission'
                        )}
                    </button>
                </div>
            </div>
        </>
    );
}
