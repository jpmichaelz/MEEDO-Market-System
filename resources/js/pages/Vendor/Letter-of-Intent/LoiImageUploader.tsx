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
import { memo, useCallback } from 'react';

interface LetterOfIntentData {
    loi_id: number;
    approval_status: 'pending' | 'approved' | 'rejected' | 'cancelled';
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
    onCancel?: () => void;
    onResubmit?: () => void;
    onCancelLoi?: () => void;
    currentLoi: LetterOfIntentData | null;
    isLoading: boolean;
    vendorApprovalStatus: 'pending' | 'approved' | 'rejected' | 'cancelled';
}

// Memoized status configuration to prevent recreation
const statusConfig = {
    pending: {
        color: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <Clock size={16} />,
        label: 'Pending Review',
        message: 'Your document is currently being verified.',
    },
    approved: {
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: <CheckCircle size={16} />,
        label: 'Approved',
        message: 'Your vendor account has been approved!',
    },
    rejected: {
        color: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: <XCircle size={16} />,
        label: 'Rejected',
        message: 'Please re-upload your document.',
    },
    cancelled: {
        color: 'bg-gray-50 text-gray-700 border-gray-200',
        icon: <XCircle size={16} />,
        label: 'Cancelled',
        message: 'Your LOI submission has been cancelled.',
    },
} as const;

const LoiImageUploader = memo(function LoiImageUploader({
    fileInputRef,
    fileName,
    selectedFile,
    isUploading,
    onFileChange,
    onFileUpload,
    onCancel,
    onResubmit,
    onCancelLoi,
    currentLoi,
    isLoading,
    vendorApprovalStatus,
}: LoiImageUploaderProps) {
    // Memoized handlers to prevent unnecessary re-renders
    const handleViewUploaded = useCallback(() => {
        if (!currentLoi?.image_url) return;
        window.open(currentLoi.image_url, '_blank', 'noopener,noreferrer');
    }, [currentLoi]);

    const handleViewSelected = useCallback(() => {
        if (!selectedFile) return;
        const url = URL.createObjectURL(selectedFile);
        window.open(url, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }, [selectedFile]);

    // Show loading state
    if (isLoading) {
        return (
            <div className="flex justify-center py-8">
                <Loader2 size={24} className="animate-spin text-gray-400" />
            </div>
        );
    }

    // If there's an existing LOI, show status based on vendor approval status
    if (currentLoi) {
        const currentStatus =
            statusConfig[vendorApprovalStatus] || statusConfig.pending;

        return (
            <div className="space-y-4">
                <div className={`p-4 rounded-lg border ${currentStatus.color}`}>
                    <div className="flex items-center gap-2 mb-2">
                        {currentStatus.icon}
                        <h3 className="font-semibold text-sm">
                            {currentStatus.label}
                        </h3>
                    </div>
                    <p className="text-sm mb-3">{currentStatus.message}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                        <FileText size={14} />
                        <span>{currentLoi.file_name}</span>
                        <span>•</span>
                        <span>
                            {(currentLoi.file_size / 1024 / 1024).toFixed(2)} MB
                        </span>
                    </div>
                    {currentLoi.review_date && (
                        <div className="text-xs text-gray-600 mt-1">
                            Reviewed:{' '}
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
                            className={`group relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                                currentLoi.image_url
                                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                            }`}
                        >
                            <Eye
                                size={14}
                                className="transition-transform duration-200 group-hover:scale-110"
                            />
                            <span>View</span>
                        </button>

                        {vendorApprovalStatus === 'pending' && onCancelLoi && (
                            <button
                                type="button"
                                onClick={onCancelLoi}
                                className="group relative inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-red-500 to-red-600 px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:from-red-600 hover:to-red-700 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                                title="Cancel your LOI submission"
                            >
                                <XCircle
                                    size={14}
                                    className="transition-transform duration-200 group-hover:scale-110"
                                />
                                <span>Cancel</span>
                                <div className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse"></div>
                            </button>
                        )}
                        {vendorApprovalStatus === 'pending' && onResubmit && (
                            <button
                                type="button"
                                onClick={onResubmit}
                                className="group relative inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-indigo-500 to-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:from-indigo-600 hover:to-indigo-700 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1"
                                title="Replace your current LOI with a new one"
                            >
                                <RefreshCw
                                    size={14}
                                    className="transition-transform duration-200 group-hover:rotate-180"
                                />
                                <span>Resubmit</span>
                            </button>
                        )}
                        {vendorApprovalStatus === 'rejected' && onResubmit && (
                            <button
                                type="button"
                                onClick={onResubmit}
                                className="group relative inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-amber-500 to-amber-600 px-3 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:from-amber-600 hover:to-amber-700 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1"
                            >
                                <RefreshCw
                                    size={14}
                                    className="transition-transform duration-200 group-hover:rotate-180"
                                />
                                <span>Resubmit</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Show upload form for new submissions (empty state)
    return (
        <div className="space-y-4">
            {/* Empty State Message */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                        <FileText size={20} className="text-blue-600" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-blue-900">
                            No LOI submitted yet
                        </h3>
                        <p className="text-sm text-blue-700 mt-1">
                            Once submitted, your LOI will be reviewed by the
                            Market Supervisor.
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                    <UploadCloud size={16} className="text-blue-600" />
                    Upload Your Document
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
                    className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-colors"
                >
                    <div className="bg-white dark:bg-gray-900 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                        <UploadCloud className="h-6 w-6 text-blue-600" />
                    </div>

                    {fileName ? (
                        <div className="flex items-center justify-center gap-2">
                            <div className="flex items-center gap-1 text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full text-xs">
                                <CheckCircle size={12} /> {fileName}
                            </div>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewSelected();
                                }}
                                disabled={!selectedFile}
                                className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                            >
                                <Eye size={12} />
                                View
                            </button>
                            {onCancel && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onCancel();
                                    }}
                                    disabled={isUploading}
                                    className="inline-flex items-center gap-1 rounded border px-2 py-1 text-xs font-medium border-red-200 bg-white text-red-600 hover:bg-red-50"
                                >
                                    <XCircle size={12} />
                                    Cancel
                                </button>
                            )}
                        </div>
                    ) : (
                        <div>
                            <p className="text-sm font-medium text-gray-700">
                                Drop your signed file here
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                PDF, PNG, JPG (Max 5MB)
                            </p>
                        </div>
                    )}
                </div>

                <button
                    disabled={!fileName || isUploading}
                    onClick={onFileUpload}
                    className={`mt-4 w-full py-3 rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2 ${
                        fileName && !isUploading
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : 'bg-gray-300 cursor-not-allowed'
                    }`}
                >
                    {isUploading ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Uploading...
                        </>
                    ) : (
                        'Confirm Submission'
                    )}
                </button>
            </div>
        </div>
    );
});

LoiImageUploader.displayName = 'LoiImageUploader';

export default LoiImageUploader;
