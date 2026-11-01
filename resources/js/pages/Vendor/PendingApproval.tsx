import { Head, router } from '@inertiajs/react';
import {
    AlertCircle,
    Check,
    CheckCircle2,
    Clock,
    ExternalLink,
    Eye,
    FileImage,
    FileText,
    Info,
    Loader2,
    LogOut,
    ShieldAlert,
    Trash2,
    UploadCloud,
    User,
    X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import axios from '@/lib/axios';

interface LoiData {
    loi_id: number;
    file_name: string;
    file_path: string;
    file_size: number;
    image_url: string;
    approval_status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    review_date?: string | null;
}

interface LoiHistoryItem {
    loi_id: number;
    file_name: string;
    approval_status: string;
    created_at?: string | null;
    review_date?: string | null;
}

interface VendorData {
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    contact_number: string;
    address?: string | null;
    birthdate?: string | null;
    sex?: string | null;
    occupation?: string | null;
    approval_status: string;
    record_source?: string;
    rejection_reason?: string | null;
    is_profile_approved?: boolean;
    attempts_count?: number;
    max_attempts?: number;
}

interface PendingApprovalProps {
    vendor: VendorData;
    loi: LoiData | null;
    loi_history?: LoiHistoryItem[];
}

export default function PendingApproval({
    vendor,
    loi: initialLoi,
    loi_history = [],
}: PendingApprovalProps) {
    const [currentLoi, setCurrentLoi] = useState<LoiData | null>(initialLoi);
    const [vendorStatus, setVendorStatus] = useState<string>(
        vendor.approval_status,
    );
    const [rejectionReason, setRejectionReason] = useState<string | null>(
        vendor.rejection_reason || null,
    );
    const [isCancelling, setIsCancelling] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [showFullPreview, setShowFullPreview] = useState(false);
    const previewOpenerRef = useRef<HTMLElement | null>(null);

    // Profile form state for profile_changes_required
    const [profileForm, setProfileForm] = useState({
        first_name: vendor.first_name || '',
        middle_name: vendor.middle_name || '',
        last_name: vendor.last_name || '',
        contact_number: vendor.contact_number || '',
        address: vendor.address || '',
        birthdate: vendor.birthdate || '',
        sex: vendor.sex || 'male',
        occupation: vendor.occupation || '',
    });
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    const isProfileApproved = [
        'pending_loi_review',
        'loi_revision_required',
        'needs_in_person_visit',
        'approved',
    ].includes(vendorStatus);

    const isProfileChangesRequired =
        vendorStatus === 'profile_changes_required';
    const isLoiRevisionRequired =
        vendorStatus === 'loi_revision_required' || vendorStatus === 'rejected';
    const isNeedsInPersonVisit = vendorStatus === 'needs_in_person_visit';
    const isPendingLoiReview = vendorStatus === 'pending_loi_review';
    const isPendingProfileReview =
        vendorStatus === 'pending' || vendorStatus === 'pending_profile_review';

    const isLoiRejected = Boolean(
        currentLoi?.approval_status === 'rejected' || isLoiRevisionRequired,
    );

    const handleResubmitProfile = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingProfile(true);
        router.post('/vendor/profile/resubmit', profileForm, {
            onSuccess: () => {
                toast.success('Profile resubmitted for supervisor review!');
                setVendorStatus('pending_profile_review');
                setRejectionReason(null);
            },
            onError: (err) => {
                const firstErr = Object.values(err)[0];
                toast.error(
                    typeof firstErr === 'string'
                        ? firstErr
                        : 'Failed to update profile.',
                );
            },
            onFinish: () => setIsSavingProfile(false),
        });
    };

    useEffect(() => {
        if (showFullPreview) {
            previewOpenerRef.current =
                (document.activeElement as HTMLElement) || null;
        } else if (previewOpenerRef.current) {
            previewOpenerRef.current.focus?.();
            previewOpenerRef.current = null;
        }
    }, [showFullPreview]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Optimized background polling to detect approval in near real-time
    useEffect(() => {
        // If already approved, redirect immediately
        if (vendorStatus === 'approved') {
            router.visit('/vendor/dashboard');
            return;
        }

        let isMounted = true;
        let isChecking = false;

        const checkStatus = async () => {
            // Prevent duplicate overlapping requests or polling when tab is hidden
            if (isChecking || document.visibilityState === 'hidden') return;
            isChecking = true;

            try {
                const response = await fetch(
                    '/vendor/letter-of-intent/status',
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                    },
                );

                if (!response.ok) return;

                const result = await response.json();
                if (!isMounted || !result.success || !result.data) return;

                const newVendorStatus = result.data.vendor_approval_status;
                const newLoi = result.data.loi;

                // 1. If vendor got approved by supervisor, celebrate and redirect to dashboard
                if (newVendorStatus === 'approved') {
                    setVendorStatus('approved');
                    toast.success('Your vendor account has been approved!', {
                        description: 'Redirecting to your dashboard...',
                    });
                    router.visit('/vendor/dashboard');
                    return;
                }

                // 2. If status or LOI state changed while on pending page, update state reactively
                if (newVendorStatus !== vendorStatus) {
                    setVendorStatus(newVendorStatus);
                }

                if (newLoi && newLoi.approval_status !== 'cancelled') {
                    setCurrentLoi((prev) => {
                        if (
                            !prev ||
                            prev.approval_status !== newLoi.approval_status ||
                            prev.loi_id !== newLoi.loi_id
                        ) {
                            return newLoi;
                        }
                        return prev;
                    });
                } else if (!newLoi || newLoi.approval_status === 'cancelled') {
                    setCurrentLoi(null);
                }
            } catch (error) {
                // Silently ignore background polling network errors
            } finally {
                isChecking = false;
            }
        };

        // Poll every 5 seconds; also check immediately when user switches back to this tab
        const interval = setInterval(checkStatus, 5000);
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                checkStatus();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            isMounted = false;
            clearInterval(interval);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
        };
    }, [vendorStatus]);

    const isPdf = Boolean(
        currentLoi?.file_name?.toLowerCase().endsWith('.pdf') ||
        currentLoi?.file_path?.toLowerCase().endsWith('.pdf'),
    );
    const loiUrl = currentLoi?.image_url || '/vendor/letter-of-intent/file';

    // Logout handler
    const handleLogout = () => {
        router.post('/logout');
    };

    // Cancel LOI Submission handler
    const handleCancelLoi = async () => {
        if (
            !confirm(
                'Are you sure you want to cancel your LOI submission? The uploaded image file will be deleted from our storage.',
            )
        ) {
            return;
        }

        setIsCancelling(true);
        try {
            const response = await axios.delete(
                '/vendor/letter-of-intent/cancel',
            );
            const data = response.data;

            if (data.success) {
                toast.success(
                    'LOI submission cancelled. You can now upload a new image.',
                );
                setCurrentLoi(null);
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            } else {
                toast.error(data.message || 'Failed to cancel submission');
            }
        } catch (error) {
            console.error(error);
            toast.error('An error occurred while cancelling your LOI');
        } finally {
            setIsCancelling(false);
        }
    };

    // File selection handler
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must not exceed 5MB');
                return;
            }
            const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
            if (!validTypes.includes(file.type)) {
                toast.error('File must be a JPG, JPEG, or PNG image');
                return;
            }
            setSelectedFile(file);
        }
    };

    // Upload / Resubmit Handler
    const handleUploadNewLoi = async () => {
        if (!selectedFile) {
            toast.error('Please select a file to upload.');
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const response = await axios.post(
                '/vendor/letter-of-intent/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                },
            );

            const data = response.data;

            if (data.success) {
                toast.success('Letter of Intent uploaded successfully!');
                const newLoi = data.data;
                setCurrentLoi({
                    loi_id: newLoi.loi_id,
                    file_name: newLoi.file_name,
                    file_path: newLoi.file_path,
                    file_size: newLoi.file_size,
                    image_url:
                        newLoi.image_url || `/storage/${newLoi.file_path}`,
                    approval_status: 'pending',
                });
                setVendorStatus('pending_loi_review');
                setRejectionReason(null);
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
            } else {
                toast.error(data.message || 'Failed to upload file');
            }
        } catch (error: unknown) {
            console.error(error);
            const axiosError = error as {
                response?: { data?: { message?: string } };
            };
            const msg =
                axiosError?.response?.data?.message ||
                'An error occurred during upload.';
            toast.error(msg);
        } finally {
            setIsUploading(false);
        }
    };

    const hasActiveLoi = Boolean(
        currentLoi && currentLoi.approval_status !== 'cancelled',
    );

    const isRejected =
        vendorStatus === 'rejected' ||
        (hasActiveLoi && currentLoi?.approval_status === 'rejected');

    return (
        <div className="min-h-screen relative flex flex-col justify-between p-3 sm:p-4 md:p-6 font-sans antialiased selection:bg-blue-600 selection:text-white bg-[#0f172a] overflow-x-hidden">
            {/* Background: Visible Pattern + Smooth Gradient (Exact Login Page Background) */}
            <div className="fixed inset-0 pointer-events-none z-0 bg-[#0f172a] overflow-hidden">
                {/* 1. Gradient: Navy (Bottom) to Royal Blue (Top) */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] to-[#2563eb]" />

                {/* 2. Increased Opacity: Makes the pattern stand out clearly */}
                <div
                    className="absolute inset-0 opacity-[0.4]"
                    style={{
                        backgroundImage: `url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEMAAABkCAMAAADqvX3PAAAAKlBMVEUAAADX19fX19fBwcHT09PX19fW1tbT09PW1tbV1dXOzs7Ozs7BwcHV1dX5uIg2AAAADnRSTlMAPQAKH0czAAApFAAAAHys1goAAAHwSURBVHja7ZfdcuMwCEb1GUIDcd//dZuk2n5rZzCKOzuzFzo3+XNOBAIHtQosxwi0XUw/jjh2qN1pVzV43FJwJIDLuq5tvaNmzxeEZI5wWP/p9v0gypgGYhGH8fL28yyM7ycOJkFlJW3tZDHhRdBjIO22JR6a1BGMgTAWopvr6BC1jSB1MDWyXYfvkpDlg4iiV83lITiuoXZL+U4/ltcNq2MhogaYBWMYjYU8HHfSRdTrCIOLYImemrfz8dMO6DlVGYyFMWz3tmuGY6GgO1ikXVM51JDXurBO0nyEcyPTnvOXvmyb0hzqfV64jUUYw47Re9CZe6EbeC+M39+TcfK/gTFZuxZgOSag7aMASwGkrQW1Y2lLwXRMx3RMx3T8Pw67FpSOcA5RCccOcTMNL05aRw7Fn2kizA7+1VNH6ENAOBgOxiIK888dHPVqh+Q/yeknzQfHkhx+nqyjT0QFzDUd2Skp53lp7PdFnEkYIhzQv/KRzJUV0QdDSON5+S14CEW0vqSTiAPWWDknCLsY0BZxnNP0L/Z9YQEO8yznXZ2yNwfgTu7rNFgj9aamvS9eZljMTNOeoybSGNwQkvZ+3XrCU07t4HmWSBjDLBzEwdSzhMYcRPRZNYmgdjA1FyahcKQIqpKZs8N0TMd0TMd0/BvHF8n9f8tHo7HcAAAAAElFTkSuQmCC')`,
                        backgroundRepeat: 'repeat',
                    }}
                />

                {/* 3. Soft Glow for a modern, premium feel */}
                <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-blue-500/20 blur-[150px]" />
            </div>

            <Head title="Account Status - MEEDO Market System" />

            {/* Top Floating Header Bar */}
            <header className="relative z-20 w-full px-4 sm:px-8">
                <div className="max-w-5xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl py-3 px-5 flex items-center justify-between gap-4">
                    {/* MEEDO Logo & System Title */}
                    <div className="flex items-center gap-3">
                        <img
                            src="/Images/Logo.png"
                            alt="MEEDO Logo"
                            className="h-10 w-auto object-contain drop-shadow-xs"
                        />
                        <span className="font-bold text-slate-900 text-sm sm:text-base tracking-tight">
                            MEEDO Market System
                        </span>
                    </div>

                    {/* Right User Controls */}
                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/90 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200/60 shadow-2xs">
                            <User className="h-3.5 w-3.5 text-blue-600" />
                            <span className="hidden sm:inline">
                                {vendor.first_name} {vendor.last_name}
                            </span>
                            <span className="sm:hidden">
                                {vendor.first_name}
                            </span>
                        </div>
                        <Button
                            onClick={handleLogout}
                            variant="outline"
                            size="sm"
                            className="border-slate-200 text-slate-700 hover:text-red-600 hover:bg-red-50 flex items-center gap-1.5 rounded-xl text-xs font-semibold transition-colors"
                        >
                            <LogOut className="h-3.5 w-3.5" />
                            <span>Sign Out</span>
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="max-w-5xl mx-auto w-full relative z-10 my-auto py-4 sm:py-5 space-y-4">
                {/* Visual Onboarding Progress Stepper */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md p-4 sm:p-5 w-full">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-4">
                        2-Step Application & Review Flow
                    </p>
                    <div className="relative flex items-center justify-between max-w-2xl mx-auto px-6 sm:px-14">
                        {/* Connecting Line Backdrop */}
                        <div className="absolute left-14 right-14 top-5 h-1 bg-slate-100 rounded-full -z-0">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                    vendorStatus === 'approved'
                                        ? 'w-full bg-emerald-500'
                                        : isProfileApproved
                                          ? 'w-1/2 bg-emerald-500'
                                          : isProfileChangesRequired
                                            ? 'w-1/4 bg-amber-400'
                                            : 'w-1/6 bg-blue-500'
                                }`}
                            />
                        </div>

                        {/* Step 1: Profile Review */}
                        <div className="relative z-10 flex flex-col items-center gap-2.5 bg-white px-2">
                            <div
                                className={`h-10 w-10 rounded-full font-bold text-sm flex items-center justify-center shadow-md border-2 border-white ${
                                    isProfileApproved
                                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                                        : isProfileChangesRequired
                                          ? 'bg-amber-500 text-white shadow-amber-500/20 ring-4 ring-amber-100'
                                          : 'bg-blue-600 text-white shadow-blue-500/20'
                                }`}
                            >
                                {isProfileApproved ? (
                                    <Check className="h-5 w-5 stroke-[3]" />
                                ) : isProfileChangesRequired ? (
                                    <AlertCircle className="h-5 w-5" />
                                ) : (
                                    '1'
                                )}
                            </div>
                            <div className="text-center space-y-0.5">
                                <span className="block text-xs font-bold text-slate-900">
                                    Step 1: Profile
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                        isProfileApproved
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : isProfileChangesRequired
                                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                                              : 'bg-blue-50 text-blue-700 border-blue-200'
                                    }`}
                                >
                                    {isProfileApproved
                                        ? 'Approved'
                                        : isProfileChangesRequired
                                          ? 'Action Needed'
                                          : 'In Review'}
                                </span>
                            </div>
                        </div>

                        {/* Step 2: LOI Verification */}
                        <div className="relative z-10 flex flex-col items-center gap-2.5 bg-white px-2">
                            <div
                                className={`h-10 w-10 rounded-full text-sm font-extrabold flex items-center justify-center border-2 border-white shadow-md ${
                                    vendorStatus === 'approved'
                                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                                        : isNeedsInPersonVisit
                                          ? 'bg-rose-600 text-white shadow-rose-500/20 ring-4 ring-rose-100'
                                          : isLoiRevisionRequired
                                            ? 'bg-amber-500 text-white shadow-amber-500/20 ring-4 ring-amber-100 animate-bounce-subtle'
                                            : !isProfileApproved
                                              ? 'bg-slate-200 text-slate-500'
                                              : 'bg-blue-600 text-white shadow-blue-500/20'
                                }`}
                            >
                                {vendorStatus === 'approved' ? (
                                    <Check className="h-5 w-5 stroke-[3]" />
                                ) : !isProfileApproved ? (
                                    '2'
                                ) : isNeedsInPersonVisit ? (
                                    <ShieldAlert className="h-5 w-5" />
                                ) : isLoiRevisionRequired ? (
                                    '2'
                                ) : (
                                    '2'
                                )}
                            </div>
                            <div className="text-center space-y-0.5">
                                <span className="block text-xs font-bold text-slate-900">
                                    Step 2: LOI Review
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                        vendorStatus === 'approved'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : isNeedsInPersonVisit
                                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                                              : isLoiRevisionRequired
                                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                : !isProfileApproved
                                                  ? 'bg-slate-100 text-slate-500 border-slate-200'
                                                  : 'bg-blue-50 text-blue-700 border-blue-200'
                                    }`}
                                >
                                    {vendorStatus === 'approved'
                                        ? 'Approved'
                                        : isNeedsInPersonVisit
                                          ? 'Visit Office'
                                          : isLoiRevisionRequired
                                            ? 'Revision Needed'
                                            : !isProfileApproved
                                              ? 'Locked'
                                              : 'Under Review'}
                                </span>
                            </div>
                        </div>

                        {/* Step 3: Activation */}
                        <div className="relative z-10 flex flex-col items-center gap-2.5 bg-white px-2">
                            <div
                                className={`h-10 w-10 rounded-full font-bold text-sm flex items-center justify-center border-2 border-white shadow-xs ${
                                    vendorStatus === 'approved'
                                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                                        : 'bg-slate-100 text-slate-600 border-slate-300'
                                }`}
                            >
                                {vendorStatus === 'approved' ? (
                                    <Check className="h-5 w-5 stroke-[3]" />
                                ) : (
                                    '3'
                                )}
                            </div>
                            <div className="text-center space-y-0.5">
                                <span className="block text-xs font-bold text-slate-700">
                                    Final Activation
                                </span>
                                <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                        vendorStatus === 'approved'
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-slate-100 text-slate-600 border-slate-300'
                                    }`}
                                >
                                    {vendorStatus === 'approved'
                                        ? 'Active'
                                        : 'Pending'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Card: 2-Column Grid Layout */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 sm:p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                        {/* LEFT COLUMN: Status Banner & Explanatory Callout */}
                        <div className="space-y-6">
                            {/* Scenario A: Profile Changes Required */}
                            {isProfileChangesRequired && (
                                <div className="space-y-4">
                                    <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-5 flex items-start gap-4 shadow-xs">
                                        <div className="p-3 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                                            <AlertCircle className="h-6 w-6" />
                                        </div>
                                        <div className="space-y-1.5 flex-1">
                                            <h2 className="text-base font-bold text-amber-900">
                                                Profile Changes Requested
                                            </h2>
                                            <p className="text-xs sm:text-sm font-semibold text-amber-800 leading-relaxed">
                                                Supervisor Instructions:
                                            </p>
                                            <div className="bg-white/90 rounded-xl p-3 border border-amber-200/50 text-xs text-amber-900 leading-relaxed whitespace-pre-line font-medium">
                                                {rejectionReason ||
                                                    'Please review and update your profile details below as instructed.'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Inline Profile Editing Form */}
                                    <form
                                        onSubmit={handleResubmitProfile}
                                        className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3"
                                    >
                                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                                            Update Profile Details
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="text-[11px] font-semibold text-slate-600">
                                                    First Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={
                                                        profileForm.first_name
                                                    }
                                                    onChange={(e) =>
                                                        setProfileForm({
                                                            ...profileForm,
                                                            first_name:
                                                                e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-semibold text-slate-600">
                                                    Last Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={
                                                        profileForm.last_name
                                                    }
                                                    onChange={(e) =>
                                                        setProfileForm({
                                                            ...profileForm,
                                                            last_name:
                                                                e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-semibold text-slate-600">
                                                    Contact Number (09...)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={
                                                        profileForm.contact_number
                                                    }
                                                    onChange={(e) =>
                                                        setProfileForm({
                                                            ...profileForm,
                                                            contact_number:
                                                                e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-semibold text-slate-600">
                                                    Occupation
                                                </label>
                                                <input
                                                    type="text"
                                                    value={
                                                        profileForm.occupation
                                                    }
                                                    onChange={(e) =>
                                                        setProfileForm({
                                                            ...profileForm,
                                                            occupation:
                                                                e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white"
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="text-[11px] font-semibold text-slate-600">
                                                    Address
                                                </label>
                                                <input
                                                    type="text"
                                                    value={profileForm.address}
                                                    onChange={(e) =>
                                                        setProfileForm({
                                                            ...profileForm,
                                                            address:
                                                                e.target.value,
                                                        })
                                                    }
                                                    required
                                                    className="w-full text-xs rounded-lg border border-slate-200 p-2 bg-white"
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            type="submit"
                                            disabled={isSavingProfile}
                                            size="sm"
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs h-9 mt-2"
                                        >
                                            {isSavingProfile
                                                ? 'Resubmitting...'
                                                : 'Resubmit Profile for Review'}
                                        </Button>
                                    </form>
                                </div>
                            )}

                            {/* Scenario B: LOI Revision Required */}
                            {isLoiRevisionRequired && (
                                <div className="space-y-4">
                                    <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-5 flex items-start gap-4 shadow-xs">
                                        <div className="p-3 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                                            <ShieldAlert className="h-6 w-6" />
                                        </div>
                                        <div className="space-y-1.5 flex-1">
                                            <div className="flex items-center justify-between">
                                                <h2 className="text-base font-bold text-amber-900">
                                                    Letter of Intent Revision
                                                    Required
                                                </h2>
                                                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-200/60 text-amber-900 rounded-full">
                                                    Attempt{' '}
                                                    {(vendor.attempts_count ??
                                                        0) + 1}{' '}
                                                    of 3
                                                </span>
                                            </div>
                                            <p className="text-xs sm:text-sm font-semibold text-amber-800 leading-relaxed">
                                                Supervisor Revision Notes:
                                            </p>
                                            <div className="bg-white/80 rounded-xl p-3 border border-amber-200/50 text-xs text-amber-900 leading-relaxed whitespace-pre-line font-medium">
                                                {rejectionReason ||
                                                    'Please review your document requirements and upload a corrected signed copy.'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                                        <p className="font-semibold text-slate-800">
                                            🔒 Profile Locked:
                                        </p>
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                            Step 1 (Profile) has been verified
                                            and locked. You only need to upload
                                            your revised Letter of Intent on the
                                            right.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Scenario C: Needs In-Person Visit */}
                            {isNeedsInPersonVisit && (
                                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-4 shadow-xs">
                                    <div className="p-3 bg-rose-100 text-rose-700 rounded-xl shrink-0">
                                        <ShieldAlert className="h-6 w-6" />
                                    </div>
                                    <div className="space-y-2 flex-1">
                                        <h2 className="text-base font-bold text-rose-900">
                                            In-Person Consultation Required
                                        </h2>
                                        <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
                                            You have reached the maximum online
                                            submission attempts (3/3). To ensure
                                            your application is processed
                                            properly, please visit the MEEDO
                                            Office in Balingasag with physical
                                            paper copies of your documents.
                                        </p>
                                        <div className="bg-white/80 rounded-xl p-3 border border-rose-200/50 text-xs text-rose-900 leading-relaxed">
                                            <strong>Supervisor Note:</strong>{' '}
                                            {rejectionReason ||
                                                'Please visit MEEDO office for in-person document review.'}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Scenario D: Step 1 or Step 2 Under Review */}
                            {!isProfileChangesRequired &&
                                !isLoiRevisionRequired &&
                                !isNeedsInPersonVisit && (
                                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 flex items-start gap-4 shadow-xs">
                                        <div className="p-3 bg-blue-100 text-blue-700 rounded-xl shrink-0 mt-0.5">
                                            <Clock className="h-6 w-6" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <h2 className="text-base font-bold text-blue-900">
                                                {isPendingLoiReview
                                                    ? 'Step 2: LOI Under Review'
                                                    : 'Step 1: Profile Under Review'}
                                            </h2>
                                            <p className="text-xs sm:text-sm text-blue-800 leading-relaxed">
                                                {isPendingLoiReview
                                                    ? 'Your Profile has been approved! The Market Supervisor is currently reviewing your Letter of Intent.'
                                                    : 'Your registration and profile details are currently being verified by the Market Supervisor.'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                            {/* Explanatory Callout */}
                            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-600 leading-relaxed space-y-3 shadow-xs">
                                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">
                                    <Info className="h-4 w-4 text-blue-600 shrink-0" />
                                    What happens after approval?
                                </div>
                                <p className="leading-relaxed">
                                    Once the Market Supervisor approves your
                                    Letter of Intent, your Vendor Account will
                                    be fully activated. You will gain immediate
                                    access to:
                                </p>
                                <ul className="space-y-1.5 text-xs text-slate-700 font-medium pl-1">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                        Interactive Vendor Dashboard & Stall
                                        Selection
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                        Stall Rental Applications & Contract
                                        Downloads
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                        Digital Billing, Payment History, and QR
                                        Codes
                                    </li>
                                </ul>
                                <div className="mt-3 pt-3 border-t border-slate-200/90 text-xs text-amber-800 bg-amber-50/80 p-3 rounded-xl flex items-start gap-2.5">
                                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                    <span>
                                        <strong>Deposit Notice:</strong> After
                                        your rental application is approved, a
                                        refundable{' '}
                                        <strong>
                                            security deposit equivalent to 1
                                            month rent
                                        </strong>{' '}
                                        (e.g. ₱5,000 depending on your assigned
                                        stall's monthly rate) is required at the
                                        Revenue Collector office to finalize
                                        your contract and receive keys.
                                    </span>
                                </div>
                            </div>

                            {/* Offline Fallback Callout */}
                            <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100 text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2.5 shadow-xs">
                                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm border-b border-blue-200 pb-2">
                                    <Info className="h-4 w-4 text-blue-600 shrink-0" />
                                    Need Help or Offline Submission?
                                </div>
                                <p className="leading-relaxed text-[11px] sm:text-xs">
                                    If you cannot upload your document or need
                                    assistance, you can submit your Letter of
                                    Intent physically:
                                </p>
                                <div className="space-y-1.5 pl-1">
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                                        📍 Office Location:
                                    </p>
                                    <p className="text-[11px] sm:text-xs text-slate-600 pl-4">
                                        Municipal Economic Enterprise
                                        Development Office (MEEDO), Ground
                                        Floor, Municipal Gymnasium Building.
                                    </p>
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-800 flex items-center gap-1.5 mt-2">
                                        ⏰ Operating Hours:
                                    </p>
                                    <p className="text-[11px] sm:text-xs text-slate-600 pl-4">
                                        Monday to Friday, 8:00 AM – 5:00 PM
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: LOI Document Preview & Interactive Actions */}
                        <div className="space-y-4 lg:border-l lg:border-slate-200 lg:pl-8">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                    <FileText className="h-4 w-4 text-blue-600" />
                                    Letter of Intent Document
                                </h3>
                            </div>

                            {/* In-Person Consultation Notice when capped */}
                            {isNeedsInPersonVisit ? (
                                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-2">
                                    <ShieldAlert className="h-8 w-8 text-rose-600 mx-auto" />
                                    <h4 className="text-sm font-bold text-rose-900">
                                        Online LOI Upload Restricted
                                    </h4>
                                    <p className="text-xs text-rose-700 leading-relaxed">
                                        You have reached the maximum online
                                        submission attempts (3/3). Please visit
                                        the MEEDO Office in Balingasag with
                                        physical paper copies of your
                                        application documents for in-person
                                        review and verification.
                                    </p>
                                </div>
                            ) : isProfileChangesRequired ? (
                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2">
                                    <Clock className="h-8 w-8 text-amber-600 mx-auto" />
                                    <h4 className="text-sm font-bold text-amber-900">
                                        LOI Submission Paused
                                    </h4>
                                    <p className="text-xs text-amber-700 leading-relaxed">
                                        Please update and resubmit your profile
                                        details on the left. Step 2 (LOI) will
                                        resume as soon as Step 1 is reviewed by
                                        the supervisor.
                                    </p>
                                </div>
                            ) : hasActiveLoi && currentLoi ? (
                                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl shrink-0">
                                                <FileImage className="h-5 w-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 truncate">
                                                    {currentLoi.file_name}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    {(
                                                        currentLoi.file_size /
                                                        (1024 * 1024)
                                                    ).toFixed(2)}{' '}
                                                    MB
                                                </p>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            {currentLoi.image_url && (
                                                <Button
                                                    onClick={() =>
                                                        setShowFullPreview(true)
                                                    }
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-slate-300 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 text-xs font-semibold rounded-xl"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    {isPdf
                                                        ? 'Preview PDF'
                                                        : 'View Image'}
                                                </Button>
                                            )}
                                            {currentLoi.approval_status ===
                                                'pending' && (
                                                <Button
                                                    onClick={handleCancelLoi}
                                                    disabled={isCancelling}
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 flex items-center gap-1.5 text-xs font-semibold rounded-xl"
                                                >
                                                    {isCancelling ? (
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    )}
                                                    Re-upload
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Thumbnail Preview */}
                                    {isPdf ? (
                                        <div
                                            className="relative flex flex-col items-center justify-center p-6 text-center space-y-2.5 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors shadow-2xs overflow-hidden"
                                            onClick={() =>
                                                setShowFullPreview(true)
                                            }
                                        >
                                            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                                                <FileText className="h-10 w-10" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-800">
                                                    PDF Document Attached
                                                </p>
                                                <p className="text-[11px] text-slate-500 mt-0.5">
                                                    Click to preview or open
                                                    full PDF
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="secondary"
                                                className="text-xs h-8 px-3 gap-1.5 rounded-lg shadow-xs"
                                            >
                                                <Eye size={13} />
                                                Preview PDF
                                            </Button>

                                            {/* REJECTED Stamp Watermark (matching VOID OR design) */}
                                            {isLoiRejected && (
                                                <div
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-rose-950/10"
                                                >
                                                    <div className="transform -rotate-25 select-none border-4 border-dashed border-rose-600/90 px-5 py-1.5 text-center rounded-lg bg-white/85 dark:bg-slate-900/85 backdrop-blur-[1px] shadow-lg">
                                                        <div className="text-2xl sm:text-3xl font-black tracking-widest text-rose-600 uppercase leading-tight">
                                                            REJECTED
                                                        </div>
                                                        <div className="text-[9px] tracking-wider font-bold text-rose-700 dark:text-rose-400 uppercase mt-0.5">
                                                            Revision Required
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div
                                            className="relative rounded-xl overflow-hidden border border-slate-200 bg-white min-h-[160px] max-h-64 sm:max-h-72 flex justify-center items-center group cursor-pointer shadow-xs"
                                            onClick={() =>
                                                setShowFullPreview(true)
                                            }
                                        >
                                            <img
                                                src={loiUrl}
                                                alt="Letter of Intent Preview"
                                                className={`max-h-64 sm:max-h-72 object-contain p-2 transition-transform duration-200 group-hover:scale-[1.02] ${
                                                    isLoiRejected
                                                        ? 'filter grayscale-[25%] opacity-85'
                                                        : ''
                                                }`}
                                                onError={(e) => {
                                                    const target =
                                                        e.currentTarget;
                                                    if (
                                                        !target.src.includes(
                                                            '/vendor/letter-of-intent/file',
                                                        )
                                                    ) {
                                                        target.src =
                                                            '/vendor/letter-of-intent/file';
                                                    }
                                                }}
                                            />
                                            <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5 backdrop-blur-xs z-10">
                                                <Eye className="h-4 w-4" />{' '}
                                                Click to enlarge preview
                                            </div>

                                            {/* REJECTED Stamp Watermark (matching VOID OR design) */}
                                            {isLoiRejected && (
                                                <div
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-rose-950/10"
                                                >
                                                    <div className="transform -rotate-25 select-none border-4 border-dashed border-rose-600/90 px-6 py-2 text-center rounded-lg bg-white/85 dark:bg-slate-900/85 backdrop-blur-[1px] shadow-lg">
                                                        <div className="text-2xl sm:text-3xl font-black tracking-widest text-rose-600 uppercase leading-tight">
                                                            REJECTED
                                                        </div>
                                                        <div className="text-[10px] tracking-wider font-bold text-rose-700 dark:text-rose-400 uppercase mt-0.5">
                                                            Revision Required •
                                                            Resubmit Signed LOI
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Inline Replacement Upload Dropzone for Rejected LOIs */}
                                    {currentLoi.approval_status ===
                                        'rejected' && (
                                        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                                                <UploadCloud className="h-4 w-4 text-blue-600" />
                                                <span>
                                                    Upload Revised LOI Image
                                                </span>
                                            </div>

                                            <div
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                                className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all duration-200 ${
                                                    selectedFile
                                                        ? 'border-blue-500 bg-blue-50/50'
                                                        : 'border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/20'
                                                }`}
                                            >
                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/jpg"
                                                    onChange={handleFileSelect}
                                                    className="hidden"
                                                />
                                                <div className="flex flex-col items-center gap-1.5">
                                                    <UploadCloud className="h-6 w-6 text-slate-400" />
                                                    <div>
                                                        <p className="text-xs font-semibold text-slate-800">
                                                            {selectedFile
                                                                ? selectedFile.name
                                                                : 'Click to select or drag & drop replacement image'}
                                                        </p>
                                                        <p className="text-[10px] text-slate-500 mt-0.5">
                                                            JPG, PNG, or JPEG
                                                            (Max 5MB)
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {selectedFile && (
                                                <Button
                                                    onClick={handleUploadNewLoi}
                                                    disabled={isUploading}
                                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium shadow-xs"
                                                >
                                                    {isUploading ? (
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <UploadCloud className="h-4 w-4" />
                                                    )}
                                                    Upload & Submit Replacement
                                                    LOI
                                                </Button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
                                            selectedFile
                                                ? 'border-blue-500 bg-blue-50/50'
                                                : 'border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/30'
                                        }`}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/jpg"
                                            onChange={handleFileSelect}
                                            className="hidden"
                                        />
                                        <div className="flex flex-col items-center gap-2">
                                            <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                                                <UploadCloud className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-slate-800">
                                                    {selectedFile
                                                        ? selectedFile.name
                                                        : 'Click to select or drag & drop your approved LOI image'}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-0.5">
                                                    JPG, PNG, or JPEG (Max 5MB)
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedFile && (
                                        <Button
                                            onClick={handleUploadNewLoi}
                                            disabled={isUploading}
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium shadow-xs"
                                        >
                                            {isUploading ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <UploadCloud className="h-4 w-4" />
                                            )}
                                            Upload & Submit LOI Image
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Full-screen Lightbox Preview Modal */}
            {showFullPreview && currentLoi && (
                <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                            <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                {isPdf ? (
                                    <FileText className="h-4 w-4 text-blue-600" />
                                ) : (
                                    <FileImage className="h-4 w-4 text-blue-600" />
                                )}
                                {currentLoi.file_name}
                            </h4>
                            <div className="flex items-center gap-2">
                                <a
                                    href={loiUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    Open in New Tab
                                </a>
                                <Button
                                    onClick={() => setShowFullPreview(false)}
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 rounded-full text-slate-500 hover:bg-slate-200"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div className="relative p-4 overflow-auto flex items-center justify-center bg-slate-100 flex-1 min-h-[300px]">
                            {isPdf ? (
                                <iframe
                                    src={loiUrl}
                                    className="w-full h-[75vh] border-0 rounded-lg shadow-md bg-white"
                                    title="Letter of Intent PDF Preview"
                                />
                            ) : (
                                <img
                                    src={loiUrl}
                                    alt="Letter of Intent Full View"
                                    className={`max-h-[75vh] w-auto object-contain rounded-lg shadow-md ${
                                        isLoiRejected
                                            ? 'filter grayscale-[20%]'
                                            : ''
                                    }`}
                                    onError={(e) => {
                                        const target = e.currentTarget;
                                        if (
                                            !target.src.includes(
                                                '/vendor/letter-of-intent/file',
                                            )
                                        ) {
                                            target.src =
                                                '/vendor/letter-of-intent/file';
                                        }
                                    }}
                                />
                            )}

                            {/* Fullscreen REJECTED Stamp Watermark (matching VOID OR design) */}
                            {isLoiRejected && (
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-rose-950/10"
                                >
                                    <div className="transform -rotate-25 select-none border-4 sm:border-[5px] border-dashed border-rose-600/90 px-8 py-3 text-center rounded-xl bg-white/85 dark:bg-slate-900/90 backdrop-blur-[1px] shadow-2xl">
                                        <div className="text-3xl sm:text-5xl font-black tracking-widest text-rose-600 uppercase leading-tight">
                                            REJECTED
                                        </div>
                                        <div className="text-xs sm:text-sm tracking-wider font-bold text-rose-700 dark:text-rose-400 uppercase mt-1">
                                            Revision Required • Please Resubmit
                                            Signed LOI
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Footer */}
            <footer className="relative z-10 py-4 text-center text-xs font-medium text-white/80">
                MEEDO Market System • Municipal Economic Enterprise Development
                Office
            </footer>
        </div>
    );
}

PendingApproval.layout = (page: React.ReactNode) => page;
