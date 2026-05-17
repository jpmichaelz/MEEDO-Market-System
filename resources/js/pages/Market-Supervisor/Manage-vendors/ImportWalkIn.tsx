import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { router } from '@inertiajs/react';
import { AlertCircle, FileText, FileUp, Upload, X } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

interface ImportWalkInProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: (result?: any) => void;
}

export default function ImportWalkIn({
    open,
    onOpenChange,
    onSuccess,
}: ImportWalkInProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) setFile(selectedFile);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            if (droppedFile.name.match(/\.(xlsx|csv)$/i)) {
                setFile(droppedFile);
            } else {
                toast.error('Please upload an Excel or CSV file');
            }
        }
    };

    const handleImport = () => {
        if (!file) return;
        setIsUploading(true);

        const formData = new FormData();
        formData.append('file', file);

        router.post(route('market-supervisor.walk-in.import'), formData, {
            onSuccess: (page: any) => {
                const importResult = page.props.flash?.importResult;
                if (importResult) {
                    toast.success(
                        page.props.flash?.success ||
                            'Import processing completed.',
                    );
                    onSuccess?.(importResult);
                } else {
                    toast.success('Import completed successfully!');
                    onSuccess?.();
                }
                setFile(null);
                onOpenChange(false);
            },
            onError: (errors) =>
                toast.error(errors.file || 'Failed to import vendors'),
            onFinish: () => setIsUploading(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px] p-0 overflow-hidden border-none bg-white dark:bg-[#161B22] shadow-2xl ring-1 ring-black/5 dark:ring-white/5">
                <div className="relative overflow-hidden">
                    {/* Subtle Background Glow */}
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 blur-3xl rounded-full" />
                    <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-indigo-500/10 blur-3xl rounded-full" />

                    <div className="relative p-6 space-y-6">
                        <DialogHeader className="text-left space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
                                    <FileUp className="w-5 h-5" />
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
                                    className={`
                                        group relative cursor-pointer flex flex-col items-center justify-center gap-4 h-44 
                                        rounded-2xl border-2 border-dashed transition-all duration-300
                                        ${
                                            isDragging
                                                ? 'border-blue-500 bg-blue-500/5 scale-[1.02]'
                                                : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-400/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                                        }
                                    `}
                                >
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept=".xlsx,.csv"
                                        onChange={handleFileSelect}
                                    />
                                    <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-500/10 dark:group-hover:bg-blue-500/20 transition-all duration-300">
                                        <Upload className="w-7 h-7" />
                                    </div>
                                    <div className="text-center px-4">
                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            Drop your file here
                                        </p>
                                        <p className="text-xs font-medium text-slate-500 mt-1">
                                            or click to browse Excel/CSV
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-4 p-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white dark:bg-slate-800 shadow-sm text-blue-600">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                            {file.name}
                                        </p>
                                        <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                                            {(file.size / 1024).toFixed(1)} KB •
                                            Ready
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setFile(null)}
                                        className="h-9 w-9 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            )}

                            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-600 dark:text-amber-500">
                                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                <p className="text-[11px] leading-relaxed font-bold uppercase tracking-tight">
                                    Format check: Ensure Name, Email, and Stall
                                    Type columns are correctly mapped.
                                </p>
                            </div>
                        </div>

                        <DialogFooter className="flex items-center gap-3 pt-2">
                            <Button
                                variant="ghost"
                                onClick={() => onOpenChange(false)}
                                className="flex-1 rounded-xl h-12 font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleImport}
                                disabled={!file || isUploading}
                                className="flex-[1.5] rounded-xl h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                            >
                                {isUploading ? (
                                    <span className="flex items-center gap-2">
                                        <Upload className="w-4 h-4 animate-bounce" />
                                        Processing...
                                    </span>
                                ) : (
                                    'Start Import'
                                )}
                            </Button>
                        </DialogFooter>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
