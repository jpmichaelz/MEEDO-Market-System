import { Head } from '@inertiajs/react';
import axios from 'axios';
import { FileText } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import {
    cancel,
    resubmit,
    status,
    upload,
} from '@/routes/vendor/letter-of-intent';
import type { BreadcrumbItem } from '@/types';
import DigitalFileGenerator from './DigitalFileGenerator';
import LoiImageUploader from './LoiImageUploader';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Letter of Intent',
        href: '/vendor/LetterOfIntent/letter-of-intent',
    },
];

interface LetterOfIntentData {
    loi_id: number;
    approval_status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    file_name: string;
    file_size: number;
    image_url?: string;
    review_date?: string;
    reviewed_by?: string;
}

export default function LetterOfIntent() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [fileName, setFileName] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [currentLoi, setCurrentLoi] = useState<LetterOfIntentData | null>(
        null,
    );
    const [vendorApprovalStatus, setVendorApprovalStatus] = useState<
        'pending' | 'approved' | 'rejected' | 'cancelled'
    >('pending');
    const [isLoading, setIsLoading] = useState(true);

    // Memoized fetch function with abort controller
    const fetchLoiStatus = useCallback(async () => {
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
    }, []);

    // Optimized file change handler with client validation
    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
                // Client-side validation
                if (file.size > 5 * 1024 * 1024) {
                    toast.error('File size must not exceed 5MB');
                    return;
                }
                setFileName(file.name);
                setSelectedFile(file);
            }
        },
        [],
    );

    useEffect(() => {
        fetchLoiStatus();
    }, [fetchLoiStatus]);

    const handleFileUpload = async () => {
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
                // Show success message or update UI
                toast.success('File uploaded successfully!');
                // Update currentLoi to show status and disable upload
                setCurrentLoi(result.data);
                // Clear selected file
                setFileName(null);
                setSelectedFile(null);
            }
        } catch (error) {
            console.error('Upload error:', error);

            if (axios.isAxiosError(error) && error.response) {
                const response = error.response;
                const result = response.data;

                // Handle validation errors or other errors
                if (response.status === 422 && result.errors) {
                    // Validation errors
                    const errorMessages = Object.values(result.errors)
                        .flat()
                        .join('\n');
                    toast.error('Validation Error:\n' + errorMessages);
                } else if (response.status === 419) {
                    toast.error(
                        'Session expired (CSRF mismatch). Please refresh the page and try again.',
                    );
                } else {
                    // Other errors
                    toast.error(
                        'Upload failed: ' +
                            (result?.message || 'Unknown server error'),
                    );
                }
                return;
            }

            let errorMessage = 'Upload failed: ';

            if (error instanceof Error) {
                errorMessage += error.message;
            } else {
                errorMessage += 'Unknown error occurred';
            }

            toast.error(errorMessage);
        } finally {
            setIsUploading(false);
        }
    };

    const handleResubmit = useCallback(async () => {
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
    }, []);

    const handleCancel = useCallback(() => {
        setFileName(null);
        setSelectedFile(null);
        // Clear the file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        toast.info('File selection cancelled.');
    }, []);

    const handleCancelLoi = useCallback(async () => {
        if (
            !window.confirm(
                'Are you sure you want to cancel your Letter of Intent submission? This action cannot be undone.',
            )
        ) {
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
    }, []);

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Letter of Intent" />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6">
                <div className="px-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <header className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-6 rounded-t-lg relative overflow-hidden">
                            <div className="absolute inset-0 bg-black/5"></div>
                            <div className="relative flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm border border-white/30">
                                        <FileText
                                            size={24}
                                            className="text-white"
                                        />
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-bold text-white leading-tight">
                                            Letter of Intent
                                        </h1>
                                        <p className="text-sm text-blue-100 mt-0.5">
                                            Application Documents / LOI
                                            Submission
                                        </p>
                                    </div>
                                </div>
                                <div className="hidden md:block">
                                    <div className="px-4 py-2 bg-white/10 rounded-full backdrop-blur-sm border border-white/20">
                                        <span className="text-xs font-medium text-white/90">
                                            Vendor Portal
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </header>

                        <div className="p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <DigitalFileGenerator />
                                <LoiImageUploader
                                    fileInputRef={fileInputRef}
                                    fileName={fileName}
                                    selectedFile={selectedFile}
                                    isUploading={isUploading}
                                    onFileChange={handleFileChange}
                                    onFileUpload={handleFileUpload}
                                    onCancel={handleCancel}
                                    onResubmit={handleResubmit}
                                    onCancelLoi={handleCancelLoi}
                                    currentLoi={currentLoi}
                                    isLoading={isLoading}
                                    vendorApprovalStatus={vendorApprovalStatus}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
