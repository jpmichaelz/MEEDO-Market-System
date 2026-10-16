import {
    ArrowLeftFromLine,
    ArrowRightFromLine,
    FileCheck,
    Image as ImageIcon,
    Info,
    UploadCloud,
    X,
} from 'lucide-react';
import React, { useRef } from 'react';

import { Button } from '@/components/ui/button';

interface RegisterLoiUploadProps {
    loiFile: File | null;
    loiFileName: string;
    onLoiFileChange: (file: File | null) => void;
    loiError: string;
    prevStep: () => void;
    nextStep: () => void;
}

export default function RegisterLoiUpload({
    loiFile,
    loiFileName,
    onLoiFileChange,
    loiError,
    prevStep,
    nextStep,
}: RegisterLoiUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        onLoiFileChange(file);
    };

    const handleRemoveFile = () => {
        onLoiFileChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files?.[0] || null;
        if (file) {
            onLoiFileChange(file);
        }
    };

    return (
        <div className="space-y-2.5 sm:space-y-3">
            {/* Info Banner for LOI Generator */}
            <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-2.5 sm:p-3 border border-blue-200 dark:border-blue-800 text-xs text-blue-800 dark:text-blue-200">
                <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold mb-0.5">
                            Need a Letter of Intent (LOI)?
                        </p>
                        <p className="text-blue-700 dark:text-blue-300 text-xs leading-relaxed">
                            If you haven't generated your LOI yet, you can
                            create and download one using our{' '}
                            <a
                                href="/loi-wizard"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-200 transition-colors"
                            >
                                Public LOI Generator
                            </a>
                            .
                        </p>
                    </div>
                </div>
            </div>

            {/* Upload Zone */}
            <div className="space-y-1">
                <label htmlFor="loi_file" className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Upload Approved LOI Image{' '}
                    <span className="text-red-500">*</span>
                </label>

                <input
                    id="loi_file"
                    aria-label="Upload Approved LOI Image"
                    ref={fileInputRef}
                    type="file"
                    name="loi_file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleFileSelect}
                    className="hidden"
                />

                {!loiFile ? (
                    <div
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`group border-2 border-dashed rounded-xl p-4 sm:p-5 text-center cursor-pointer transition-all duration-200 ${
                            loiError
                                ? 'border-red-400 bg-red-50/50 dark:bg-red-950/20'
                                : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:border-blue-500 dark:hover:bg-blue-950/30'
                        }`}
                    >
                        <div className="flex flex-col items-center gap-1.5">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full group-hover:scale-105 transition-transform duration-200">
                                <UploadCloud className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    Tap to upload or drag & drop
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    JPG, PNG, or JPEG (Max. 5MB)
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="border border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-xl p-2.5 sm:p-3 flex items-center justify-between transition-all">
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="p-1.5 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0">
                                <ImageIcon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    {loiFileName}
                                </p>
                                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                                    <FileCheck className="h-3.5 w-3.5" />
                                    {(loiFile.size / (1024 * 1024)).toFixed(
                                        2,
                                    )}{' '}
                                    MB — Ready to submit
                                </p>
                            </div>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveFile}
                            className="text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 shrink-0 h-7 w-7 p-0 rounded-full cursor-pointer transition-colors"
                        >
                            <X className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                )}

                {loiError && (
                    <p className="text-xs font-medium text-red-600 dark:text-red-400 mt-1">
                        {loiError}
                    </p>
                )}
            </div>

            {/* Step Navigation Buttons */}
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-2.5 sm:pt-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="w-full rounded-lg border border-slate-300 hover:border-slate-400 hover:bg-slate-100 dark:border-slate-700 dark:hover:border-slate-600 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 h-9.5 sm:h-9.5 min-h-[38px] text-xs sm:text-sm font-semibold cursor-pointer active:scale-[0.99] transition-all duration-150"
                >
                    <ArrowLeftFromLine className="mr-1.5 h-4 w-4" /> Previous
                </Button>
                <Button
                    type="button"
                    onClick={nextStep}
                    className="w-full rounded-lg bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.99] h-9.5 sm:h-9.5 min-h-[38px] text-xs sm:text-sm font-semibold cursor-pointer shadow-xs hover:shadow-md transition-all duration-150"
                >
                    <span>Next Step</span>
                    <ArrowRightFromLine className="ml-1.5 h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
