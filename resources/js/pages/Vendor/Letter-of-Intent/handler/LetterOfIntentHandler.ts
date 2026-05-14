import axios from 'axios';
import { toast } from 'sonner';
import {
    cancel,
    resubmit,
    status,
    upload,
} from '@/routes/vendor/letter-of-intent';
import type { LetterOfIntentData } from '../type';

/**
 * Handlers for LetterOfIntent parent component
 */

export const fetchLoiStatusAction = async (
    setCurrentLoi: (loi: LetterOfIntentData | null) => void,
    setVendorApprovalStatus: (status: 'pending' | 'approved' | 'rejected' | 'cancelled') => void,
    setIsLoading: (loading: boolean) => void
) => {
    try {
        const response = await fetch(status().url, {
            headers: {
                Accept: 'application/json',
            },
        });

        if (!response.ok) throw new Error('Failed to fetch status');

        const result = await response.json();

        if (result.success) {
            setCurrentLoi(result.data.loi);
            setVendorApprovalStatus(result.data.vendor_approval_status);
        }
    } catch (error) {
        console.error('Failed to fetch LOI status:', error);
    } finally {
        setIsLoading(false);
    }
};

export const handleFileUploadAction = async (
    selectedFile: File | null,
    setIsUploading: (uploading: boolean) => void,
    setCurrentLoi: (loi: LetterOfIntentData | null) => void,
    setFileName: (name: string | null) => void,
    setSelectedFile: (file: File | null) => void
) => {
    if (!selectedFile) return;

    setIsUploading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
        const response = await axios.post(upload().url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Accept: 'application/json',
            },
        });

        const result = response.data;

        if (result.success) {
            toast.success('File uploaded successfully!');
            setCurrentLoi(result.data);
            setFileName(null);
            setSelectedFile(null);
        }
    } catch (error) {
        console.error('Upload error:', error);

        if (axios.isAxiosError(error) && error.response) {
            const response = error.response;
            const result = response.data;

            if (response.status === 422 && result.errors) {
                const errorMessages = Object.values(result.errors)
                    .flat()
                    .join('\n');
                toast.error('Validation Error:\n' + errorMessages);
            } else if (response.status === 419) {
                toast.error('Session expired (CSRF mismatch). Please refresh the page and try again.');
            } else {
                toast.error('Upload failed: ' + (result?.message || 'Unknown server error'));
            }
            return;
        }

        toast.error('Upload failed: ' + (error instanceof Error ? error.message : 'Unknown error occurred'));
    } finally {
        setIsUploading(false);
    }
};

export const handleResubmitAction = async (
    setCurrentLoi: (loi: LetterOfIntentData | null) => void,
    setVendorApprovalStatus: (status: 'pending' | 'approved' | 'rejected' | 'cancelled') => void,
    setFileName: (name: string | null) => void,
    setSelectedFile: (file: File | null) => void
) => {
    try {
        const response = await axios.delete(resubmit().url, {
            headers: {
                Accept: 'application/json',
            },
        });

        const result = response.data;

        if (result.success) {
            setCurrentLoi(null);
            setVendorApprovalStatus('pending');
            setFileName(null);
            setSelectedFile(null);
            toast.success(result.message || 'LOI cleared for resubmission');
        } else {
            toast.error(result.message || 'Failed to resubmit LOI');
        }
    } catch (error) {
        console.error('Resubmit error:', error);
        if (axios.isAxiosError(error) && error.response) {
            const result = error.response.data;
            toast.error(result.message || 'Failed to resubmit LOI');
        } else {
            toast.error('Failed to resubmit LOI');
        }
    }
};

export const handleCancelLoiAction = async (
    setCurrentLoi: (loi: LetterOfIntentData | null) => void,
    setVendorApprovalStatus: (status: 'pending' | 'approved' | 'rejected' | 'cancelled') => void,
    setFileName: (name: string | null) => void,
    setSelectedFile: (file: File | null) => void
) => {
    if (!window.confirm('Are you sure you want to cancel your Letter of Intent submission? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await axios.delete(cancel().url, {
            headers: {
                Accept: 'application/json',
            },
        });

        const result = response.data;

        if (result.success) {
            setCurrentLoi(null);
            setVendorApprovalStatus('pending');
            setFileName(null);
            setSelectedFile(null);
            toast.success(result.message || 'LOI cancelled successfully');
        } else {
            toast.error(result.message || 'Failed to cancel LOI');
        }
    } catch (error) {
        console.error('Cancel LOI error:', error);
        if (axios.isAxiosError(error) && error.response) {
            const result = error.response.data;
            toast.error(result.message || 'Failed to cancel LOI');
        } else {
            toast.error('Failed to cancel LOI');
        }
    }
};
