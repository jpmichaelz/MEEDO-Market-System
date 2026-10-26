import { useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Camera,
    Check,
    CheckCircle2,
    Loader2,
    Maximize2,
    Search,
    Send,
    Sparkles,
    Store,
    Trash2,
    UploadCloud,
    Wrench,
    X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { MaintenanceStall, TicketIssueType } from '@/types';
import { CATEGORY_QUICK_TAGS, ISSUE_TYPE_OPTIONS } from './constants';

interface ReportMaintenanceModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    rentedStalls: MaintenanceStall[];
    onPreviewPhoto: (url: string) => void;
    initialStallId?: string | number | null;
}

export const ReportMaintenanceModal: React.FC<ReportMaintenanceModalProps> = ({
    open,
    onOpenChange,
    rentedStalls,
    onPreviewPhoto,
    initialStallId,
}) => {
    const [selectedPhotoPreview, setSelectedPhotoPreview] = useState<
        string | null
    >(null);
    const [isDragging, setIsDragging] = useState(false);
    const [stallSearch, setStallSearch] = useState('');

    const cameraInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const filteredRentedStalls = React.useMemo(() => {
        if (!stallSearch.trim()) return rentedStalls;
        const query = stallSearch.toLowerCase().trim();
        return rentedStalls.filter((stall) => {
            const num = String(stall.stall_number || '').toLowerCase();
            const sec = String(stall.section?.section_name || '').toLowerCase();
            const est = String(stall.establishment?.name || '').toLowerCase();
            return (
                num.includes(query) ||
                sec.includes(query) ||
                est.includes(query)
            );
        });
    }, [rentedStalls, stallSearch]);

    const { data, setData, post, processing, errors, reset } = useForm<{
        stall_id: string;
        issue_type: TicketIssueType;
        description: string;
        photo: File | null;
    }>({
        stall_id:
            initialStallId !== undefined && initialStallId !== null
                ? String(initialStallId)
                : rentedStalls.length === 1
                  ? String(rentedStalls[0].stall_id)
                  : '',
        issue_type: 'electrical',
        description: '',
        photo: null,
    });

    React.useEffect(() => {
        if (open && initialStallId !== undefined && initialStallId !== null) {
            setData('stall_id', String(initialStallId));
        }
    }, [open, initialStallId]);

    const handlePhotoFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            toast.error('Please upload an image file (JPG, PNG, WEBP).');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size must be less than 5MB.');
            return;
        }
        setData('photo', file);
        setSelectedPhotoPreview(URL.createObjectURL(file));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handlePhotoFile(file);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDropPhoto = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handlePhotoFile(file);
        }
    };

    const handleRemovePhoto = () => {
        setData('photo', null);
        if (selectedPhotoPreview) {
            URL.revokeObjectURL(selectedPhotoPreview);
        }
        setSelectedPhotoPreview(null);
        if (cameraInputRef.current) cameraInputRef.current.value = '';
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleAppendQuickTag = (tag: string) => {
        const trimmed = data.description.trim();
        if (!trimmed) {
            setData('description', tag);
            return;
        }
        if (trimmed.includes(tag)) {
            return;
        }
        setData('description', `${trimmed}. ${tag}`);
    };

    const handleClose = () => {
        onOpenChange(false);
        reset();
        setStallSearch('');
        if (selectedPhotoPreview) {
            URL.revokeObjectURL(selectedPhotoPreview);
        }
        setSelectedPhotoPreview(null);
    };

    const handleSubmitTicket = (e: React.FormEvent) => {
        e.preventDefault();
        post('/vendor/maintenance-tickets', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    'Maintenance report submitted successfully! A supervisor will review it shortly.',
                );
                handleClose();
            },
            onError: () => {
                toast.error('Please complete the required details.');
            },
        });
    };

    const quickTags = CATEGORY_QUICK_TAGS[data.issue_type] || [];

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-xl w-[calc(100vw-1rem)] sm:w-full max-h-[92vh] sm:max-h-[88vh] p-0 flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0e1422] shadow-2xl gap-0">
                {/* Mobile Grab Bar Indicator */}
                <div className="sm:hidden flex justify-center pt-2 pb-0.5 bg-gradient-to-r from-blue-50/90 via-indigo-50/40 to-slate-50/80 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-slate-900/40">
                    <div className="w-10 h-1 bg-slate-300/80 dark:bg-slate-700 rounded-full" />
                </div>

                {/* Header with Visual Accent */}
                <DialogHeader className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-r from-blue-50/90 via-indigo-50/40 to-slate-50/80 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-slate-900/40 shrink-0 text-left">
                    <div className="flex items-center gap-3">
                        <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 shrink-0">
                            <Wrench className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                        </div>
                        <div className="min-w-0 flex-1 pr-6">
                            <div className="flex items-center gap-2">
                                <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                                    Report Stall Issue
                                </DialogTitle>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100/90 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60">
                                    Fast Dispatch
                                </span>
                            </div>
                            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
                                Select issue category, describe what's happening, and attach photo.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmitTicket}
                    className="flex flex-col flex-1 min-h-0 overflow-hidden"
                >
                    {/* Scrollable Form Body */}
                    <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4 sm:space-y-5">
                        {/* 1. Affected Stall Selection */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                                <span>
                                    Stall Location{' '}
                                    <span className="text-rose-500">*</span>
                                </span>
                                {rentedStalls.length === 1 && (
                                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" />{' '}
                                        Auto-Selected
                                    </span>
                                )}
                            </Label>

                            {rentedStalls.length === 1 ? (
                                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                                            <Store className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                                Stall{' '}
                                                {rentedStalls[0].stall_number}
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {rentedStalls[0].section
                                                    ?.section_name ||
                                                    rentedStalls[0]
                                                        .establishment?.name ||
                                                    'Main Market'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                                        Active Rental
                                    </span>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {/* Search Input for Rented Stalls */}
                                    <div className="relative">
                                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <input
                                            type="text"
                                            value={stallSearch}
                                            onChange={(e) =>
                                                setStallSearch(e.target.value)
                                            }
                                            placeholder="Search active stall (e.g. Lambago, GYM-16)..."
                                            className="w-full pl-8.5 pr-8 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        />
                                        {stallSearch && (
                                            <button
                                                type="button"
                                                onClick={() => setStallSearch('')}
                                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Stalls Grid */}
                                    {filteredRentedStalls.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-0.5 scrollbar-thin">
                                            {filteredRentedStalls.map((stall) => {
                                                const isSelected =
                                                    data.stall_id ===
                                                    String(stall.stall_id);
                                                return (
                                                    <button
                                                        key={stall.stall_id}
                                                        type="button"
                                                        onClick={() =>
                                                            setData(
                                                                'stall_id',
                                                                String(
                                                                    stall.stall_id,
                                                                ),
                                                            )
                                                        }
                                                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.98] ${
                                                            isSelected
                                                                ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                                                                : 'bg-slate-50/60 dark:bg-slate-900/30 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <div
                                                                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                                                    isSelected
                                                                        ? 'bg-blue-600 text-white shadow-xs'
                                                                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                                                }`}
                                                            >
                                                                <Store className="w-4 h-4" />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p
                                                                    className={`text-xs font-bold truncate ${
                                                                        isSelected
                                                                            ? 'text-blue-700 dark:text-blue-300'
                                                                            : 'text-slate-800 dark:text-slate-200'
                                                                    }`}
                                                                >
                                                                    Stall{' '}
                                                                    {
                                                                        stall.stall_number
                                                                    }
                                                                </p>
                                                                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                                                                    {stall.section
                                                                        ?.section_name ||
                                                                        stall
                                                                            .establishment
                                                                            ?.name ||
                                                                        'Assigned Stall'}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="shrink-0">
                                                            {isSelected ? (
                                                                <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                                                                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                                </span>
                                                            ) : (
                                                                <span className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700 block" />
                                                            )}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="text-center py-4 px-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-slate-800">
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                No active stalls matching &ldquo;{stallSearch}&rdquo;
                                            </p>
                                        </div>
                                    )}

                                    {!data.stall_id && (
                                        <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                                            <AlertCircle className="w-3 h-3" />{' '}
                                            Please tap to select your stall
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

                        {/* 2. Issue Category Selection (Visual Grid) */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Issue Category{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <span className="text-[11px] text-slate-400">
                                    Tap to select category
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {ISSUE_TYPE_OPTIONS.map((opt) => {
                                    const IconComponent = opt.icon;
                                    const isSelected =
                                        data.issue_type === opt.value;
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() =>
                                                setData('issue_type', opt.value)
                                            }
                                            className={`p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between gap-1.5 cursor-pointer active:scale-[0.98] ${
                                                isSelected
                                                    ? opt.activeClass
                                                    : `${opt.bgClass} ${opt.borderClass}`
                                            }`}
                                        >
                                            <div className="flex items-center justify-between w-full">
                                                <div
                                                    className={`p-1.5 rounded-lg border ${opt.accentColor}`}
                                                >
                                                    <IconComponent className="w-3.5 h-3.5" />
                                                </div>
                                                {isSelected && (
                                                    <span
                                                        className={`w-4 h-4 rounded-full ${opt.badgeClass} flex items-center justify-center shadow-2xs`}
                                                    >
                                                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                                                    </span>
                                                )}
                                            </div>
                                            <div>
                                                <p
                                                    className={`text-xs leading-tight ${
                                                        isSelected
                                                            ? 'font-extrabold text-slate-900 dark:text-white'
                                                            : 'font-semibold text-slate-800 dark:text-slate-200'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </p>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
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

                        {/* 3. Description & Quick Prompt Tags */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label
                                    htmlFor="description"
                                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                >
                                    Description{' '}
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <span className="text-[11px] text-slate-400">
                                    {data.description.length}/3000
                                </span>
                            </div>

                            {/* Quick Suggestion Tags (Horizontal Scroll on Mobile) */}
                            {quickTags.length > 0 && (
                                <div className="space-y-1">
                                    <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <Sparkles className="w-3 h-3 text-amber-500" />
                                        <span>Quick suggestions:</span>
                                    </div>
                                    <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 pb-1 -mx-0.5 px-0.5 scrollbar-none">
                                        {quickTags.map((tag, idx) => {
                                            const isAppended =
                                                data.description.includes(tag);
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() =>
                                                        handleAppendQuickTag(tag)
                                                    }
                                                    className={`text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 transition-all cursor-pointer border flex items-center gap-1 ${
                                                        isAppended
                                                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800 font-medium'
                                                            : 'bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-blue-700 dark:hover:text-blue-300 border-slate-200/80 dark:border-slate-700 active:scale-95'
                                                    }`}
                                                >
                                                    {isAppended ? (
                                                        <Check className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            +
                                                        </span>
                                                    )}
                                                    {tag}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <Textarea
                                id="description"
                                placeholder="Describe what happened or where the issue is located in your stall..."
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                rows={3}
                                className="rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 text-xs resize-none focus-visible:ring-blue-500"
                            />
                            {errors.description && (
                                <p className="text-xs text-rose-500 font-medium">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* 4. Photo Proof (Direct Camera / Upload from Files) */}
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                                <span>
                                    Attach Photo / Take Photo{' '}
                                    <span className="text-slate-400 font-normal">
                                        (Recommended)
                                    </span>
                                </span>
                                <span className="text-[11px] text-slate-400">
                                    JPG, PNG, WEBP &bull; Max 5MB
                                </span>
                            </Label>

                            {/* Hidden Inputs for Camera vs File Chooser */}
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
                                <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-900/70 p-2.5 flex items-center justify-between gap-3 shadow-2xs">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-black shrink-0 relative border border-slate-200 dark:border-slate-800">
                                            <img
                                                src={selectedPhotoPreview}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                                                {data.photo?.name ||
                                                    'Attached Incident Photo'}
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                {data.photo
                                                    ? `${(data.photo.size / (1024 * 1024)).toFixed(2)} MB`
                                                    : 'Ready to submit'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0 pr-1">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                onPreviewPhoto(
                                                    selectedPhotoPreview,
                                                )
                                            }
                                            className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
                                        >
                                            <Maximize2 className="h-3.5 w-3.5 mr-1" />{' '}
                                            View
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={handleRemovePhoto}
                                            className="h-8 px-2.5 rounded-lg text-xs cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5 mr-1" />{' '}
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDropPhoto}
                                    className={`border-2 border-dashed transition-all rounded-2xl p-4 sm:p-5 text-center ${
                                        isDragging
                                            ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                                            : 'border-slate-200/90 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-slate-50/50 dark:bg-slate-900/30'
                                    }`}
                                >
                                    <div className="flex flex-col items-center justify-center space-y-3">
                                        {/* Action Buttons: Take Photo vs Upload Photo */}
                                        <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    cameraInputRef.current?.click()
                                                }
                                                className="p-3 rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer group shadow-2xs active:scale-98"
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
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer group shadow-2xs active:scale-98"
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

                                        <p className="hidden sm:block text-[11px] text-slate-400 dark:text-slate-500">
                                            or drag and drop your photo here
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
                    <DialogFooter className="px-4 sm:px-6 py-3 sm:py-3.5 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-slate-100 dark:border-slate-800/80 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 shrink-0">
                        <div className="hidden sm:flex text-[11px] text-slate-400 dark:text-slate-500 items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                            <span>
                                Submitted directly to market supervisors
                            </span>
                        </div>

                        <div className="flex items-center gap-2 justify-end w-full sm:w-auto">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                disabled={processing}
                                className="flex-1 sm:flex-none rounded-xl text-xs h-10 sm:h-9 px-4 cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    processing ||
                                    !data.stall_id ||
                                    !data.description.trim()
                                }
                                className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs h-10 sm:h-9 px-5 shadow-sm shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />{' '}
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-4 w-4" /> Submit
                                        Report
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
