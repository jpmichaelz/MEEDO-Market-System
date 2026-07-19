import {
    AlertCircle,
    FileText,
    FileUp,
    Loader2,
    Upload,
    X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { ImportResultData } from './Dialogs/ImportResultDialog';

interface ImportWalkInProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onValidated?: (result: ImportResultData) => void;
}

export default function ImportWalkIn({
    open,
    onOpenChange,
    onValidated,
}: ImportWalkInProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Simulate progress while processing
    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;

        if (isUploading) {
            setProgress(0);
            interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 90) {
                        if (interval) clearInterval(interval);
                        return prev;
                    }
                    return prev + Math.random() * 10;
                });
            }, 300);
        } else {
            setProgress(100);
            const timeout = setTimeout(() => setProgress(0), 500);
            return () => clearTimeout(timeout);
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isUploading]);

    const validateFile = (selectedFile: File): boolean => {
        if (!selectedFile.name.match(/\.(xlsx|csv)$/i)) {
            toast.error('Please upload an Excel or CSV file');
            return false;
        }
        return true;
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && validateFile(selectedFile)) {
            setFile(selectedFile);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile && validateFile(droppedFile)) {
            setFile(droppedFile);
        }
    };

    const handleValidate = async () => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setIsUploading(true);

        try {
            const response = await fetch(
                route('market-supervisor.walk-in.import'),
                {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        Accept: 'application/json',
                        'X-CSRF-Token':
                            document.querySelector<HTMLMetaElement>(
                                'meta[name="csrf-token"]',
                            )?.content || '',
                    },
                    credentials: 'same-origin',
                },
            );

            if (response.ok) {
                const data = await response.json();

                // Complete the progress bar before transitioning
                setProgress(100);
                await new Promise((resolve) => setTimeout(resolve, 400));

                setFile(null);
                onOpenChange(false);

                // Pass the parsed result directly to the parent
                if (data.importResult && onValidated) {
                    onValidated(data.importResult);
                }
            } else {
                const errorData = await response.json();
                console.error('Validation error:', errorData);
                toast.error(
                    errorData.errors?.file || 'Failed to validate the file',
                );
            }
        } catch (error) {
            console.error('Import error:', error);
            toast.error('Failed to validate the file');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="overflow-hidden border-none bg-white p-0 shadow-2xl ring-1 ring-black/5 sm:max-w-110 dark:bg-[#161B22] dark:ring-white/5">
                <div className="relative overflow-hidden">
                    {/* Subtle Background Glow */}
                    <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

                    {/* Loading Overlay — covers the dialog content */}
                    {isUploading && (
                        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm dark:bg-[#161B22]/90">
                            {/* Animated rings */}
                            <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
                                <div className="absolute inset-0 animate-ping rounded-full bg-blue-500/20" />
                                <div className="absolute inset-2 animate-[spin_3s_linear_infinite] rounded-full border-[3px] border-blue-500/30 border-t-blue-500" />
                                <div className="absolute inset-4 animate-[spin_2s_linear_infinite_reverse] rounded-full border-[3px] border-indigo-500/30 border-t-indigo-500" />
                                <Loader2 className="h-6 w-6 animate-spin text-blue-600 dark:text-blue-400" />
                            </div>

                            {/* Title & subtitle */}
                            <p className="mb-1 text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                                Validating File
                            </p>
                            <p className="mb-5 text-xs font-medium text-slate-500">
                                Checking rows for errors…
                            </p>

                            {/* Progress bar */}
                            <div className="w-56 space-y-2">
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-linear-to-r from-blue-600 to-indigo-600 transition-all duration-300 ease-out"
                                        style={{
                                            width: `${Math.round(progress)}%`,
                                        }}
                                    />
                                </div>
                                <p className="text-center text-[11px] font-bold tabular-nums text-slate-500">
                                    {Math.round(progress)}%
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="relative space-y-6 p-6">
                        <DialogHeader className="space-y-2 text-left">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
                                    <FileUp className="h-5 w-5" />
                                </div>
                                <div>
                                    <DialogTitle className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                        Import Vendors
                                    </DialogTitle>
                                    <DialogDescription className="text-sm font-medium text-slate-500">
                                        Add walk-in vendors via spreadsheet
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-4">
                            {!file ? (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className={`group relative flex h-44 cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed transition-all duration-300 ${isDragging ? 'scale-[1.02] border-blue-500 bg-blue-500/5' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50/50 dark:border-slate-800 dark:hover:border-blue-400/50 dark:hover:bg-slate-800/30'}`}
                                >
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept=".xlsx,.csv"
                                        onChange={handleFileSelect}
                                    />
                                    <div className="rounded-full bg-slate-100 p-4 text-slate-400 transition-all duration-300 group-hover:bg-blue-500/10 group-hover:text-blue-500 dark:bg-slate-800 dark:group-hover:bg-blue-500/20">
                                        <Upload className="h-7 w-7" />
                                    </div>
                                    <div className="px-4 text-center">
                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            Drop your file here
                                        </p>
                                        <p className="mt-1 text-xs font-medium text-slate-500">
                                            or click to browse Excel/CSV
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="animate-in fade-in zoom-in-95 flex items-center gap-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 duration-200">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm dark:bg-slate-800">
                                        <FileText className="h-6 w-6" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                            {file.name}
                                        </p>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                            {(file.size / 1024).toFixed(1)} KB •
                                            Ready
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setFile(null)}
                                        className="h-9 w-9 rounded-full text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            )}

                            <div className="flex items-start gap-3 rounded-xl border border-amber-500/10 bg-amber-500/5 p-3.5 text-amber-600 dark:text-amber-500">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                <p className="text-[11px] font-bold uppercase leading-relaxed tracking-tight">
                                    Format check: Ensure Name, Email, and Stall
                                    Type columns are correctly mapped.
                                </p>
                            </div>
                        </div>

                        <DialogFooter className="flex items-center gap-3 pt-2">
                            <Button
                                variant="ghost"
                                onClick={() => onOpenChange(false)}
                                disabled={isUploading}
                                className="h-12 flex-1 rounded-xl font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleValidate}
                                disabled={!file || isUploading}
                                className="h-12 flex-[1.5] rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 font-black text-white shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] hover:from-blue-700 hover:to-indigo-700 active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                            >
                                {isUploading ? (
                                    <span className="flex items-center gap-2">
                                        <Upload className="h-4 w-4 animate-bounce" />
                                        Validating...
                                    </span>
                                ) : (
                                    'Validate File'
                                )}
                            </Button>
                        </DialogFooter>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
