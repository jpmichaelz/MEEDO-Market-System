import { Head } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import DigitalFileGenerator from './DigitalFileGenerator';
import {
    fetchLoiStatusAction,
    handleCancelLoiAction,
    handleFileUploadAction,
    handleResubmitAction,
} from './handler/LetterOfIntentHandler';
import LoiImageUploader from './LoiImageUploader';
import type { LetterOfIntentData } from './type';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Letter of Intent',
        href: '/vendor/LetterOfIntent/letter-of-intent',
    },
];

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

    // Optimized fetch function
    const fetchLoiStatus = useCallback(() => {
        fetchLoiStatusAction(
            setCurrentLoi,
            setVendorApprovalStatus,
            setIsLoading,
        );
    }, []);

    useEffect(() => {
        fetchLoiStatus();
    }, [fetchLoiStatus]);

    // Optimized file change handler with client validation
    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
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

    const handleFileUpload = useCallback(async () => {
        await handleFileUploadAction(
            selectedFile,
            setIsUploading,
            setCurrentLoi,
            setFileName,
            setSelectedFile,
        );
    }, [selectedFile]);

    const handleResubmit = useCallback(async () => {
        await handleResubmitAction(
            setCurrentLoi,
            setVendorApprovalStatus,
            setFileName,
            setSelectedFile,
        );
    }, []);

    const handleCancel = useCallback(() => {
        setFileName(null);
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        toast.info('File selection cancelled.');
    }, []);

    const handleCancelLoi = useCallback(async () => {
        await handleCancelLoiAction(
            setCurrentLoi,
            setVendorApprovalStatus,
            setFileName,
            setSelectedFile,
        );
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
