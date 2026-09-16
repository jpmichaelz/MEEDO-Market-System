import { useForm } from '@inertiajs/react';
import {
    FileText,
    Loader2,
    Mail,
    MapPin,
    Phone,
    PlusCircle,
    UploadCloud,
    User,
    X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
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
    const [previewFileName, setPreviewFileName] = useState<string | null>(null);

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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('loi_file', file);
        setPreviewFileName(file ? file.name : null);
    };

    const handleRemoveFile = () => {
        setData('loi_file', null);
        setPreviewFileName(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleClose = (isOpen: boolean) => {
        if (!isOpen && !processing) {
            reset();
            clearErrors();
            setPreviewFileName(null);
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

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden border-slate-200 dark:border-slate-800">
                <form onSubmit={handleSubmit}>
                    {/* Header */}
                    <div className="bg-slate-50/80 dark:bg-slate-900/40 p-5 border-b border-slate-100 dark:border-slate-800">
                        <DialogHeader>
                            <div className="flex items-center gap-2.5">
                                <div className="h-9 w-9 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                    <PlusCircle className="h-5 w-5" />
                                </div>
                                <div>
                                    <DialogTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                        Register Walk-in Vendor
                                    </DialogTitle>
                                    <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        Directly register a vendor present in
                                        the office with their details and paper
                                        LOI.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>
                    </div>

                    {/* Form Body */}
                    <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                        {/* Name Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="first_name"
                                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    First Name{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="first_name"
                                        placeholder="Juan"
                                        value={data.first_name}
                                        onChange={(e) =>
                                            setData(
                                                'first_name',
                                                e.target.value,
                                            )
                                        }
                                        className="pl-8 text-xs h-9"
                                        disabled={processing}
                                        required
                                    />
                                </div>
                                {errors.first_name && (
                                    <p className="text-[11px] text-red-500">
                                        {errors.first_name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="last_name"
                                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Last Name{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="last_name"
                                        placeholder="Dela Cruz"
                                        value={data.last_name}
                                        onChange={(e) =>
                                            setData('last_name', e.target.value)
                                        }
                                        className="pl-8 text-xs h-9"
                                        disabled={processing}
                                        required
                                    />
                                </div>
                                {errors.last_name && (
                                    <p className="text-[11px] text-red-500">
                                        {errors.last_name}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Contact info row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Email Address{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="vendor@example.com"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData('email', e.target.value)
                                        }
                                        className="pl-8 text-xs h-9"
                                        disabled={processing}
                                        required
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-[11px] text-red-500">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="contact_number"
                                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Contact Number{' '}
                                    <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="contact_number"
                                        placeholder="09123456789"
                                        value={data.contact_number}
                                        onChange={(e) =>
                                            setData(
                                                'contact_number',
                                                e.target.value,
                                            )
                                        }
                                        className="pl-8 text-xs h-9"
                                        disabled={processing}
                                        required
                                    />
                                </div>
                                {errors.contact_number && (
                                    <p className="text-[11px] text-red-500">
                                        {errors.contact_number}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="address"
                                className="text-xs font-medium text-slate-700 dark:text-slate-300"
                            >
                                Barangay / Address{' '}
                                <span className="text-red-500">*</span>
                            </Label>
                            <div className="relative">
                                <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="address"
                                    placeholder="Barangay 1, Balingasag, Misamis Oriental"
                                    value={data.address}
                                    onChange={(e) =>
                                        setData('address', e.target.value)
                                    }
                                    className="pl-8 text-xs h-9"
                                    disabled={processing}
                                    required
                                />
                            </div>
                            {errors.address && (
                                <p className="text-[11px] text-red-500">
                                    {errors.address}
                                </p>
                            )}
                        </div>

                        {/* LOI File Upload */}
                        <div className="space-y-1.5 pt-1">
                            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                Paper Letter of Intent (Optional Scanned
                                Copy/Photo)
                            </Label>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                className="hidden"
                                onChange={handleFileChange}
                                disabled={processing}
                            />

                            {!previewFileName ? (
                                <div
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    className="cursor-pointer border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 rounded-lg p-4 flex flex-col items-center justify-center text-center transition-colors bg-slate-50/50 dark:bg-slate-900/30"
                                >
                                    <UploadCloud className="h-6 w-6 text-slate-400 mb-1" />
                                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                        Click to upload paper LOI document
                                    </p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">
                                        Supports PDF, JPG, JPEG, PNG (Max 5MB)
                                    </p>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between p-2.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <FileText className="h-4 w-4 text-blue-500 shrink-0" />
                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                                            {previewFileName}
                                        </span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={handleRemoveFile}
                                        disabled={processing}
                                        className="h-6 w-6 text-slate-400 hover:text-red-500"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            )}

                            {errors.loi_file && (
                                <p className="text-[11px] text-red-500">
                                    {errors.loi_file}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="p-4 bg-slate-50/80 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800">
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleClose(false)}
                                disabled={processing}
                                className="text-xs h-8"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="text-xs h-8 bg-blue-600 hover:bg-blue-700 text-white"
                            >
                                {processing && (
                                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                )}
                                Register Vendor
                            </Button>
                        </DialogFooter>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
export default RegisterWalkInVendorModal;
