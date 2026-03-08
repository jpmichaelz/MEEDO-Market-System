import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { status, upload } from '@/routes/vendor/letter-of-intent';
import { Head } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import DigitalFileGenerator from './DigitalFileGenerator';
import LoiImageUploader from './LoiImageUploader';

interface LetterOfIntentData {
    loi_id: number;
    approval_status: 'pending' | 'approved' | 'rejected';
    file_name: string;
    file_size: number;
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
            const response = await fetch(upload().url, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                    Accept: 'application/json',
                },
            });

            // Check if response is HTML (error page) instead of JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const htmlText = await response.text();
                console.error(
                    'Server returned HTML instead of JSON:',
                    htmlText.substring(0, 200),
                );
                throw new Error(
                    'Server returned an error page. Please check your authentication and vendor status.',
                );
            }

            const result = await response.json();

            if (response.ok && result.success) {
                // Show success message or update UI
                toast.success('File uploaded successfully!');
                // Update currentLoi to show status and disable upload
                setCurrentLoi(result.data);
                // Clear selected file
                setFileName(null);
                setSelectedFile(null);
            } else {
                // Handle validation errors or other errors
                if (response.status === 422 && result.errors) {
                    // Validation errors
                    const errorMessages = Object.values(result.errors)
                        .flat()
                        .join('\n');
                    toast.error('Validation Error:\n' + errorMessages);
                } else {
                    // Other errors
                    toast.error(
                        'Upload failed: ' + (result.message || 'Unknown error'),
                    );
                }
            }
        } catch (error) {
            console.error('Upload error:', error);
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

    return (
        <AppSidebarLayout>
            <Head title="Letter of Intent" />

            <div className="h-full bg-slate-50 flex flex-col overflow-hidden">
                <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                            <FileText size={20} className="text-indigo-600" />
                        </div>

                        <div>
                            <h2 className="text-sm font-semibold text-gray-900 leading-none">
                                Letter of Intent
                            </h2>

                            <p className="text-xs text-gray-500 mt-1">
                                Application Documents / LOI Submission
                            </p>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-6 lg:p-10">
                    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-6">
                        {/* Digital File Generator */}
                        <DigitalFileGenerator />

                        {/* Image Uploader */}
                        <LoiImageUploader
                            fileInputRef={fileInputRef}
                            fileName={fileName}
                            isUploading={isUploading}
                            onFileChange={handleFileChange}
                            onFileUpload={handleFileUpload}
                            currentLoi={currentLoi}
                            isLoading={isLoading}
                            vendorApprovalStatus={vendorApprovalStatus}
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
