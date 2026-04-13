import { Head } from '@inertiajs/react';
import axios from 'axios';
import { FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { status, upload } from '@/routes/vendor/letter-of-intent';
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
    approval_status: 'pending' | 'approved' | 'rejected';
    file_name: string;
    file_size: number;
    image_url?: string;
    review_date?: string;
    reviewed_by?: string;
}

export default function LetterOfIntentStatic() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [fileName, setFileName] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [currentLoi, setCurrentLoi] = useState<LetterOfIntentData | null>(
        null,
    );
    const [vendorApprovalStatus, setVendorApprovalStatus] = useState<
        'pending' | 'approved' | 'rejected'
    >('pending');
    const [isLoading, setIsLoading] = useState(true);

    // Fetch current LOI status on component mount
    useEffect(() => {
        const fetchLoiStatus = async () => {
            try {
                const response = await fetch(status().url, {
                    headers: {
                        Accept: 'application/json',
                    },
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    setCurrentLoi(result.data.loi);
                    setVendorApprovalStatus(result.data.vendor_approval_status);
                }
            } catch (error) {
                console.error('Failed to fetch LOI status:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchLoiStatus();
    }, []);

    // File upload handler
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            setSelectedFile(file);
        }
    };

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

    const handleResubmit = () => {
        // Clear current LOI to allow resubmission
        setCurrentLoi(null);
        setVendorApprovalStatus('pending');
        setFileName(null);
        setSelectedFile(null);
        toast.info('You can now upload a new document.');
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Letter of Intent" />

            <div className="h-full bg-slate-100 dark:bg-gray-900 flex flex-col overflow-hidden transition-colors duration-300">
                <div className="overflow-y-auto p-2 md:p-2 lg:p-4">
                    <div className="max-w-5xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-200/50 dark:border-gray-700/50 transition-colors duration-300">
                        <header className="bg-blue-700 px-6 py-4 flex items-center justify-between shrink-0 transition-colors duration-300 rounded-t-2xl">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-white/20 rounded-lg border border-white/10 transition-colors duration-300">
                                    <FileText
                                        size={20}
                                        className="text-white"
                                    />
                                </div>

                                <div>
                                    <h2 className="text-sm font-semibold text-white leading-none">
                                        Letter of Intent
                                    </h2>

                                    <p className="text-xs text-indigo-100 mt-1">
                                        Application Documents / LOI Submission
                                    </p>
                                </div>
                            </div>
                        </header>

                        <div className="p-6 lg:p-8">
                            <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-6">
                                {/* Digital File Generator */}
                                <DigitalFileGenerator />

                                {/* Image Uploader */}
                                <LoiImageUploader
                                    fileInputRef={fileInputRef}
                                    fileName={fileName}
                                    selectedFile={selectedFile}
                                    isUploading={isUploading}
                                    onFileChange={handleFileChange}
                                    onFileUpload={handleFileUpload}
                                    onResubmit={handleResubmit}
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
