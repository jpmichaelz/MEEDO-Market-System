import type { LetterOfIntentData } from '../type';

/**
 * Handlers for LOI Image Uploader
 */

export const handleViewUploadedFile = (currentLoi: LetterOfIntentData | null) => {
    if (!currentLoi?.image_url) return;
    window.open(currentLoi.image_url, '_blank', 'noopener,noreferrer');
};

export const handleViewSelectedFile = (selectedFile: File | null) => {
    if (!selectedFile) return;
    const url = URL.createObjectURL(selectedFile);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

export const statusConfig = {
    pending: {
        color: 'bg-amber-50 text-amber-700 border-amber-200',
        label: 'Pending Review',
        message: 'Your document is currently being verified.',
    },
    approved: {
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        label: 'Approved',
        message: 'Your vendor account has been approved!',
    },
    rejected: {
        color: 'bg-rose-50 text-rose-700 border-rose-200',
        label: 'Rejected',
        message: 'Please re-upload your document.',
    },
    cancelled: {
        color: 'bg-gray-50 text-gray-700 border-gray-200',
        label: 'Cancelled',
        message: 'Your LOI submission has been cancelled.',
    },
} as const;
