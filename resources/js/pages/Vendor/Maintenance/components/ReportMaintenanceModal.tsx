import React, { useRef, useState } from 'react';
import { useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Camera,
    Check,
    CheckCircle2,
    FileText,
    Loader2,
    Maximize2,
    Send,
    ShieldAlert,
    Trash2,
    UploadCloud,
    Wrench,
} from 'lucide-react';
import { toast } from 'sonner';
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
import { Textarea } from '@/components/ui/textarea';
import type {
    MaintenanceStall,
    TicketIssueType,
    TicketPriority,
} from '@/types';
import { ISSUE_TYPE_OPTIONS } from './constants';

interface ReportMaintenanceModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rentedStalls: MaintenanceStall[];
    onPreviewPhoto: (url: string) => void;
}

export const ReportMaintenanceModal: React.FC<ReportMaintenanceModalProps> = ({
    open,
    onOpenChange,
    rentedStalls,
    onPreviewPhoto,
}) => {
    const [selectedPhotoPreview, setSelectedPhotoPreview] = useState<string | null>(null);

    const cameraInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        stall_id: string;
        issue_type: TicketIssueType;
        title: string;
        description: string;
        priority: TicketPriority;
        photo: File | null;
    }>({
        stall_id: rentedStalls.length === 1 ? String(rentedStalls[0].stall_id) : '',
        issue_type: 'electrical',
        title: '',
        description: '',
        priority: 'medium',
        photo: null,
    });

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('photo', file);
            setSelectedPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleDropPhoto = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith('image/')) {
            setData('photo', file);
            setSelectedPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleRemovePhoto = () => {
        setData('photo', null);
        setSelectedPhotoPreview(null);
        if (cameraInputRef.current) cameraInputRef.current.value = '';
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmitTicket = (e: React.FormEvent) => {
        e.preventDefault();
        post('/vendor/maintenance-tickets', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    'Maintenance ticket submitted successfully! A supervisor will review it shortly.'
                );
                onOpenChange(false);
                reset();
                setSelectedPhotoPreview(null);
            },
            onError: () => {
                toast.error('Please complete all required fields.');
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl w-[calc(100vw-2rem)] max-h-[88vh] sm:max-h-[85vh] p-0 flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0e1422] shadow-2xl gap-0">
                {/* Sticky Header */}
                <DialogHeader className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-r from-blue-50/90 via-indigo-50/30 to-slate-50/80 dark:from-blue-950/40 dark:via-indigo-950/20 dark:to-slate-900/40 shrink-0 text-left">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20 shrink-0">
                            <Wrench className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1 pr-6">
                            <div className="flex items-center gap-2">
                                <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                                    Report Stall Maintenance Issue
                                </DialogTitle>
                                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100/80 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50">
                                    Direct Dispatch
                                </span>
                            </div>
                            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Submit damage details for supervisor review and technician dispatch.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmitTicket}
                    className="flex flex-col flex-1 min-h-0 overflow-hidden"
                >
                    {/* Scrollable Form Body */}
                    <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
                        {/* Stall Selection */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="stall_id"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
                            >
                                <span>
                                    Affected Stall <span className="text-rose-500">*</span>
                                </span>
                                {rentedStalls.length === 1 && (
                                    <span className="text-[11px] font-medium text-slate-400">
                                        Auto-selected
                                    </span>
                                )}
                            </Label>

                            {rentedStalls.length === 1 ? (
                                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-bold text-xs">
                                            #{rentedStalls[0].stall_number}
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                                Stall {rentedStalls[0].stall_number}
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {rentedStalls[0].section?.section_name ||
                                                    rentedStalls[0].establishment?.name ||
                                                    'Main Market Stall'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md">
                                        <CheckCircle2 className="w-3 h-3" /> Active Rental
                                    </span>
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-0.5">
                                        {rentedStalls.map((stall) => {
                                            const isSelected =
                                                data.stall_id === String(stall.stall_id);
                                            return (
                                                <button
                                                    key={stall.stall_id}
                                                    type="button"
                                                    onClick={() =>
                                                        setData('stall_id', String(stall.stall_id))
                                                    }
                                                    className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                                                            : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <div
                                                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                                                                isSelected
                                                                    ? 'bg-blue-600 text-white shadow-xs'
                                                                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700'
                                                            }`}
                                                        >
                                                            #{stall.stall_number}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p
                                                                className={`text-xs font-bold truncate ${
                                                                    isSelected
                                                                        ? 'text-blue-700 dark:text-blue-300'
                                                                        : 'text-slate-800 dark:text-slate-200'
                                                                }`}
                                                            >
                                                                Stall {stall.stall_number}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                                                                {stall.section?.section_name ||
                                                                    stall.establishment?.name ||
                                                                    'Assigned Stall'}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="shrink-0">
                                                        {isSelected ? (
                                                            <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                                                                <Check className="w-3 h-3" />
                                                            </span>
                                                        ) : (
                                                            <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 block" />
                                                        )}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {!data.stall_id && (
                                        <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                                            <AlertCircle className="w-3 h-3" /> Please tap to select
                                            which rented stall has the issue
                                        </p>
                                    )}
                                </div>
                            )}
                            {errors.stall_id && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.stall_id}
                                </p>
                            )}
                        </div>

                        {/* Issue Category Selection (Visual Grid) */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Issue Category <span className="text-rose-500">*</span>
                                </Label>
                                <span className="text-[11px] text-slate-400">
                                    Select one that fits best
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {ISSUE_TYPE_OPTIONS.map((opt) => {
                                    const IconComponent = opt.icon;
                                    const isSelected = data.issue_type === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setData('issue_type', opt.value)}
                                            className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between gap-1.5 cursor-pointer ${
                                                isSelected
                                                    ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                                                    : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between w-full">
                                                <div className={`p-1.5 rounded-lg border ${opt.accentColor}`}>
                                                    <IconComponent className="w-3.5 h-3.5" />
                                                </div>
                                                {isSelected && (
                                                    <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                                                        <Check className="w-2.5 h-2.5" />
                                                    </span>
                                                )}
                                            </div>
                                            <div>
                                                <p
                                                    className={`text-xs font-bold leading-tight ${
                                                        isSelected
                                                            ? 'text-blue-700 dark:text-blue-300'
                                                            : 'text-slate-800 dark:text-slate-200'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </p>
                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">
                                                    {opt.description}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.issue_type && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.issue_type}
                                </p>
                            )}
                        </div>

                        {/* Urgency & Severity Segmented Picker */}
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Urgency & Severity <span className="text-rose-500">*</span>
                            </Label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {[
                                    {
                                        value: 'low',
                                        label: 'Low',
                                        desc: 'Minor cosmetic',
                                        activeColor:
                                            'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-400 ring-2 ring-slate-400/20',
                                    },
                                    {
                                        value: 'medium',
                                        label: 'Medium',
                                        desc: 'Standard repair',
                                        activeColor:
                                            'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-500 ring-2 ring-blue-500/20',
                                    },
                                    {
                                        value: 'high',
                                        label: 'High',
                                        desc: 'Impairs business',
                                        activeColor:
                                            'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300 border-orange-500 ring-2 ring-orange-500/20',
                                    },
                                    {
                                        value: 'urgent',
                                        label: '🚨 Urgent',
                                        desc: 'Sparks / Flood / Danger',
                                        activeColor:
                                            'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-500 ring-2 ring-rose-500/20',
                                    },
                                ].map((p) => {
                                    const isSelected = data.priority === p.value;
                                    return (
                                        <button
                                            key={p.value}
                                            type="button"
                                            onClick={() =>
                                                setData('priority', p.value as TicketPriority)
                                            }
                                            className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                                                isSelected
                                                    ? `${p.activeColor} font-bold shadow-xs`
                                                    : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                                            }`}
                                        >
                                            <p className="text-xs font-bold">{p.label}</p>
                                            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                                                {p.desc}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                            {errors.priority && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.priority}
                                </p>
                            )}
                        </div>

                        {/* Title / Problem Summary */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label
                                    htmlFor="title"
                                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                >
                                    Problem Summary <span className="text-rose-500">*</span>
                                </Label>
                                <span className="text-[11px] text-slate-400">
                                    {data.title.length}/255
                                </span>
                            </div>
                            <div className="relative">
                                <Input
                                    id="title"
                                    placeholder="e.g., Main power socket sparking or Ceiling leaking water"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    maxLength={255}
                                    className="h-10 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-xs pl-9"
                                />
                                <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                            </div>
                            {errors.title && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="description"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                                Detailed Description <span className="text-rose-500">*</span>
                            </Label>
                            <Textarea
                                id="description"
                                placeholder="Describe exactly what happened, specific location in the stall, and when it started..."
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows={3}
                                className="rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-xs resize-none"
                            />
                            {errors.description && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* Photo Proof Upload */}
                        <div className="space-y-2">
                            <Label
                                htmlFor="photo"
                                className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
                            >
                                <span>
                                    Attach Photo Evidence{' '}
                                    <span className="text-slate-400 font-normal">
                                        (Optional)
                                    </span>
                                </span>
                                <span className="text-[11px] text-slate-400">
                                    JPG, PNG, WEBP &bull; Max 5MB
                                </span>
                            </Label>

                            {/* Hidden Inputs for Specific Actions */}
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/jpg,image/webp"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />

                            {selectedPhotoPreview ? (
                                <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-900/5 dark:bg-slate-950 p-2.5 flex items-center justify-between gap-3 shadow-2xs">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-black shrink-0 relative border border-slate-200 dark:border-slate-800">
                                            <img
                                                src={selectedPhotoPreview}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                                                {data.photo?.name || 'Attached Incident Photo'}
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                {data.photo
                                                    ? `${(data.photo.size / (1024 * 1024)).toFixed(2)} MB`
                                                    : 'Ready to upload'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0 pr-1">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onPreviewPhoto(selectedPhotoPreview)}
                                            className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
                                        >
                                            <Maximize2 className="h-3.5 w-3.5 mr-1" /> View
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={handleRemovePhoto}
                                            className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onDragOver={(e) => e.preventDefault()}
                                    onDrop={handleDropPhoto}
                                    className="border-2 border-dashed border-slate-200/90 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 transition-colors rounded-2xl p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/30 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-3">
                                        {/* Action Buttons: Take Photo vs Upload Photo */}
                                        <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
                                            <button
                                                type="button"
                                                onClick={() => cameraInputRef.current?.click()}
                                                className="p-3 rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer group shadow-2xs"
                                            >
                                                <div className="p-2 rounded-lg bg-blue-600 text-white shadow-xs group-hover:scale-105 transition-transform">
                                                    <Camera className="h-4 w-4" />
                                                </div>
                                                <span className="text-xs font-bold">
                                                    Take Photo
                                                </span>
                                                <span className="text-[10px] text-blue-600/70 dark:text-blue-400/70">
                                                    Open Camera
                                                </span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer group shadow-2xs"
                                            >
                                                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 group-hover:scale-105 transition-transform">
                                                    <UploadCloud className="h-4 w-4" />
                                                </div>
                                                <span className="text-xs font-bold">
                                                    Upload Photo
                                                </span>
                                                <span className="text-[10px] text-slate-400">
                                                    Choose from files
                                                </span>
                                            </button>
                                        </div>

                                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                            or drag and drop your image file here
                                        </p>
                                    </div>
                                </div>
                            )}
                            {errors.photo && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.photo}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Sticky Footer */}
                    <DialogFooter className="px-5 sm:px-6 py-3.5 sm:py-4 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-xs border-t border-slate-100 dark:border-slate-800/80 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
                        <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                            <ShieldAlert className="w-3.5 h-3.5 text-blue-500" />
                            <span>Dispatched to market maintenance staff</span>
                        </div>

                        <div className="flex items-center gap-2 justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={processing}
                                className="rounded-xl text-xs h-9 px-4 cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    processing ||
                                    !data.stall_id ||
                                    !data.title ||
                                    !data.description
                                }
                                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs h-9 px-4 shadow-sm shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-3.5 w-3.5" /> Submit Incident Ticket
                                    </>
                                )}
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
