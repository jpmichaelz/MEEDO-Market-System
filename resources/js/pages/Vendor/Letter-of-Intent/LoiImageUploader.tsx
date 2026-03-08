import {
    CheckCircle,
    Clock,
    FileText,
    Loader2,
    UploadCloud,
    XCircle,
} from 'lucide-react';

interface LetterOfIntentData {
    loi_id: number;
    approval_status: 'pending' | 'approved' | 'rejected';
    file_name: string;
    file_size: number;
    review_date?: string;
    reviewed_by?: string;
}

interface LoiImageUploaderProps {
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    fileName: string | null;
    isUploading: boolean;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onFileUpload: () => void;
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
    isUploading,
    onFileChange,
    onFileUpload,
    currentLoi,
    isLoading,
    vendorApprovalStatus,
}: LoiImageUploaderProps) {
    // Show loading state
    if (isLoading) {
        return (
            <div className="flex flex-col space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col">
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
                </div>
            </div>
        );
    }

    // Show upload form for new submissions
    const approvalStatus = 'pending';
    const currentStatus =
        statusConfig[approvalStatus as keyof typeof statusConfig];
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

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col">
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
