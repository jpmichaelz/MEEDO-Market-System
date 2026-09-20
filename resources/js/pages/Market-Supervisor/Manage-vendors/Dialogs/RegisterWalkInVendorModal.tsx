import { useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    FileText,
    Image as ImageIcon,
    Loader2,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    UploadCloud,
    User,
    UserPlus,
    X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterWalkInVendorModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function RegisterWalkInVendorModal({
    open,
    onOpenChange,
    onSuccess,
}: RegisterWalkInVendorModalProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            first_name: string;
            last_name: string;
            email: string;
            contact_number: string;
            address: string;
            loi_file: File | null;
        }>({
            first_name: '',
            last_name: '',
            email: '',
            contact_number: '',
            address: '',
            loi_file: null,
        });

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const validateAndSetFile = (file: File): boolean => {
        const validExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
        const ext = file.name.split('.').pop()?.toLowerCase();

        if (!ext || !validExtensions.includes(ext)) {
            toast.error(
                'Invalid file format. Please upload a PDF, JPG, or PNG document.',
            );
            return false;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error('File size exceeds the 5MB limit.');
            return false;
        }

        setData('loi_file', file);
        setSelectedFile(file);
        return true;
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        if (file) {
            validateAndSetFile(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            validateAndSetFile(droppedFile);
        }
    };

    const handleRemoveFile = () => {
        setData('loi_file', null);
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleClose = (isOpen: boolean) => {
        if (!isOpen && !processing) {
            reset();
            clearErrors();
            setSelectedFile(null);
            setIsDragging(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            onOpenChange(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        post(route('market-supervisor.walk-in.register'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Walk-in vendor registered successfully!');
                handleClose(false);
                onSuccess?.();
            },
            onError: (err) => {
                console.error('Walk-in registration errors:', err);
                const firstErrorMessage = Object.values(err)[0];
                toast.error(
                    typeof firstErrorMessage === 'string'
                        ? firstErrorMessage
                        : 'Please correct the highlighted form errors.',
                );
            },
        });
    };

    const isImageFile = (fileName: string) => {
        return /\.(jpg|jpeg|png)$/i.test(fileName);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="overflow-hidden border-none bg-white p-0 shadow-2xl ring-1 ring-black/5 sm:max-w-[500px] dark:bg-[#111827] dark:ring-white/10">
                <div className="relative">
                    {/* Glowing Accent Orbs */}
                    <div className="pointer-events-none absolute -top-20 -right-20 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-500/15" />
                    <div className="pointer-events-none absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />

                    <form onSubmit={handleSubmit} className="relative">
                        {/* Compact Header */}
                        <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-slate-800/80 dark:bg-slate-900/40">
                            <DialogHeader className="text-left">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25">
                                            <UserPlus className="h-4.5 w-4.5" />
                                        </div>
                                        <div>
                                            <DialogTitle className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                                                Register Walk-in Vendor
                                            </DialogTitle>
                                            <DialogDescription className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                Onboard an on-site vendor with credentials & LOI
                                            </DialogDescription>
                                        </div>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="hidden sm:inline-flex border-blue-500/20 bg-blue-500/5 px-2 py-0.5 text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider"
                                    >
                                        On-Site Record
                                    </Badge>
                                </div>
                            </DialogHeader>

                            {/* Slim Micro-Banner */}
                            <div className="mt-2.5 flex items-center gap-2 rounded-md border border-blue-100 bg-blue-50/70 px-2.5 py-1.5 dark:border-blue-900/30 dark:bg-blue-950/30">
                                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                                <p className="text-[10.5px] leading-tight text-slate-600 dark:text-slate-300">
                                    Credentials auto-generate upon saving. 7-day grace period for physical LOI.
                                </p>
                            </div>
                        </div>

                        {/* Form Body - Reduced Height & Spacing */}
                        <div className="max-h-[52vh] space-y-3 overflow-y-auto px-4 py-3 sm:px-5 sm:py-3.5">
                            {/* Personal Details Section */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Personal Information
                                    </h4>
                                    <span className="text-[9.5px] text-slate-400 font-medium">Required *</span>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="first_name"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            First Name <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="first_name"
                                                placeholder="Juan"
                                                value={data.first_name}
                                                onChange={(e) =>
                                                    setData('first_name', e.target.value)
                                                }
                                                className="h-8 rounded-lg border-slate-200 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {errors.first_name && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.first_name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="last_name"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Last Name <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="last_name"
                                                placeholder="Dela Cruz"
                                                value={data.last_name}
                                                onChange={(e) =>
                                                    setData('last_name', e.target.value)
                                                }
                                                className="h-8 rounded-lg border-slate-200 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {errors.last_name && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.last_name}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Contact & Address Section */}
                            <div className="space-y-2">
                                <div className="border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Contact & Address
                                    </h4>
                                </div>

                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="email"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Email Address <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="vendor@example.com"
                                                value={data.email}
                                                onChange={(e) =>
                                                    setData('email', e.target.value)
                                                }
                                                className="h-8 rounded-lg border-slate-200 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <Label
                                            htmlFor="contact_number"
                                            className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Contact Number <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative">
                                            <Phone className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                id="contact_number"
                                                placeholder="0917 123 4567"
                                                value={data.contact_number}
                                                onChange={(e) =>
                                                    setData('contact_number', e.target.value)
                                                }
                                                className="h-8 rounded-lg border-slate-200 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                                disabled={processing}
                                                required
                                            />
                                        </div>
                                        {errors.contact_number && (
                                            <p className="text-[10px] font-medium text-red-500">
                                                {errors.contact_number}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <Label
                                        htmlFor="address"
                                        className="text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                        Barangay / Complete Address <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <MapPin className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                                        <Input
                                            id="address"
                                            placeholder="Barangay 1, Balingasag, Misamis Oriental"
                                            value={data.address}
                                            onChange={(e) =>
                                                setData('address', e.target.value)
                                            }
                                            className="h-8 rounded-lg border-slate-200 pl-8 text-xs transition-colors focus-visible:border-blue-500 focus-visible:ring-1 focus-visible:ring-blue-500/30 dark:border-slate-800 dark:bg-slate-900/60 dark:focus-visible:border-blue-500"
                                            disabled={processing}
                                            required
                                        />
                                    </div>
                                    {errors.address && (
                                        <p className="text-[10px] font-medium text-red-500">
                                            {errors.address}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Streamlined Compact LOI Dropzone */}
                            <div className="space-y-1.5 pt-0.5">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-1 dark:border-slate-800">
                                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Paper Letter of Intent (LOI)
                                    </h4>
                                    <span className="text-[9.5px] text-slate-400">Optional</span>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="hidden"
                                    onChange={handleFileChange}
                                    disabled={processing}
                                />

                                {!selectedFile ? (
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={`group cursor-pointer rounded-lg border border-dashed px-3 py-2 text-left transition-all duration-200 flex items-center justify-between gap-2.5 ${
                                            isDragging
                                                ? 'border-blue-500 bg-blue-50/60 dark:bg-blue-950/30'
                                                : 'border-slate-200 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/20 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-blue-500/60'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg bg-blue-100/70 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                                                <UploadCloud className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                                                    Click to browse or drop paper LOI
                                                </p>
                                                <p className="text-[9.5px] text-slate-400">
                                                    PDF, JPG, PNG • Max 5MB
                                                </p>
                                            </div>
                                        </div>
                                        <span className="hidden sm:inline-block shrink-0 rounded bg-slate-200/70 px-2 py-0.5 text-[9.5px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                            Browse
                                        </span>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-between rounded-lg border border-blue-200/80 bg-blue-50/40 px-3 py-1.5 shadow-2xs dark:border-blue-900/40 dark:bg-blue-950/30">
                                        <div className="flex items-center gap-2.5 overflow-hidden">
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white">
                                                {isImageFile(selectedFile.name) ? (
                                                    <ImageIcon className="h-3.5 w-3.5" />
                                                ) : (
                                                    <FileText className="h-3.5 w-3.5" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                                                    {selectedFile.name}
                                                </p>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[9.5px] text-slate-500 font-mono">
                                                        {formatFileSize(selectedFile.size)}
                                                    </span>
                                                    <span className="inline-flex items-center gap-0.5 text-[9.5px] font-medium text-emerald-600 dark:text-emerald-400">
                                                        <CheckCircle2 className="h-2.5 w-2.5" /> Attached
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={handleRemoveFile}
                                            disabled={processing}
                                            className="h-6 w-6 rounded text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                                            title="Remove attached file"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                )}

                                {errors.loi_file && (
                                    <p className="text-[10px] font-medium text-red-500">
                                        {errors.loi_file}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Compact Footer */}
                        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-5 sm:py-3 dark:border-slate-800/80 dark:bg-slate-900/40">
                            <DialogFooter className="flex items-center justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => handleClose(false)}
                                    disabled={processing}
                                    className="h-8 rounded-lg border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="h-8 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/25 transition-all hover:bg-blue-700"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                            <span>Registering...</span>
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                                            <span>Register Vendor</span>
                                        </>
                                    )}
                                </Button>
                            </DialogFooter>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default RegisterWalkInVendorModal;
