import { Deferred, Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    Calendar,
    Check,
    Clock,
    Dices,
    Download,
    FileText,
    Info,
    QrCode,
    Receipt,
    SquareArrowOutUpRight,
    Store,
    X,
    XCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { PesoSign } from '@/components/CurrencyIcon';
import { route } from 'ziggy-js';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import VendorDashboardSkeleton from '@/components/skeletons/vendor/VendorDashboardSkeleton';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import ApplicationUnselectedModal from './components/ApplicationUnselectedModal';
import VendorApprovalModal from './components/VendorApprovalModal';
import WinnerCongratulationsModal from './components/WinnerCongratulationsModal';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
];

interface ActiveRental {
    rental_id: number;
    stall_number: string;
    establishment_name: string;
    section_name: string;
    rental_status: string;
    monthly_rent: number;
    payment_status: string;
    end_date: string;
    next_bill_due_date: string | null;
}

interface PendingRental {
    rental_id: number;
    stall_number: string;
    establishment_name: string;
    section_name: string;
    monthly_rent: number;
    security_deposit_due_at: string | null;
    hours_remaining: number;
    days_remaining: number;
}

interface PendingApplication {
    application_id: number;
    application_status: string;
    submitted_at: string | null;
    stall_number: string;
    establishment_name: string;
    has_conflict: boolean;
    scheduled_raffle_at: string | null;
}

interface VendorDashboardProps {
    auth: {
        user: {
            user_id: number;
            username: string;
            role: string;
            email: string;
            first_name: string;
            last_name: string;
            vendor?: {
                vendor_id: number;
                first_name: string;
                last_name: string;
                email: string;
                contact_number: string;
                account_status: string;
                approval_status: string;
                letter_of_intent: string | null;
                qr_code?: string;
            };
        };
    };
    current_status:
        | 'approved_without_application'
        | 'application_pending'
        | 'application_approved_pending_deposit'
        | 'occupied_active_lease'
        | 'cancelled'
        | 'rejected';
    status_details: ActiveRental | PendingRental | PendingApplication | any;
    pending_application_details?: PendingApplication | null;
    pending_applications_count?: number;
    billing_summary: {
        current_balance: number;
        overdue_bills_count: number;
        total_paid: number;
    };
    [key: string]: unknown;
}

interface LiveDepositCountdownProps {
    dueAt: string;
}

function LiveDepositCountdown({ dueAt }: LiveDepositCountdownProps) {
    const [timeLeft, setTimeLeft] = useState<{
        days: number;
        hours: number;
        minutes: number;
        seconds: number;
        isExpired: boolean;
    }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false });

    useEffect(() => {
        const calculateTimeLeft = () => {
            const difference = +new Date(dueAt) - +new Date();
            if (difference <= 0) {
                return {
                    days: 0,
                    hours: 0,
                    minutes: 0,
                    seconds: 0,
                    isExpired: true,
                };
            }

            return {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
                isExpired: false,
            };
        };

        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [dueAt]);

    if (timeLeft.isExpired) {
        return (
            <div className="text-xs font-bold text-rose-600 dark:text-rose-400 mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-500 animate-pulse" />
                <span>Reservation Expired</span>
            </div>
        );
    }

    return (
        <div className="flex items-baseline gap-1 mt-1 text-rose-655 dark:text-rose-455 font-mono">
            <span className="text-xl sm:text-2xl font-black">
                {timeLeft.days}d
            </span>
            <span className="text-base sm:text-lg font-bold">
                {timeLeft.hours}h
            </span>
            <span className="text-base sm:text-lg font-bold">
                {timeLeft.minutes}m
            </span>
            <span className="text-xs sm:text-sm font-bold animate-pulse text-rose-500/80">
                {timeLeft.seconds}s
            </span>
            <span className="text-[10px] text-slate-500 ml-1 font-sans uppercase font-bold tracking-wider">
                remaining
            </span>
        </div>
    );
}

function VendorDashboard({
    auth,
    current_status,
    status_details,
    pending_application_details,
    pending_applications_count = 0,
    billing_summary,
}: VendorDashboardProps) {
    const vendor = auth.user.vendor;
    const first_name = vendor?.first_name || 'there';
    const activeRental =
        current_status === 'occupied_active_lease' ? status_details : null;
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [isDismissing, setIsDismissing] = useState(false);
    const isApproved = vendor?.approval_status === 'approved';
    const hasLetterOfIntent = vendor?.letter_of_intent !== null;
    const isDepositOverdue =
        current_status === 'application_approved_pending_deposit' &&
        status_details?.security_deposit_due_at
            ? new Date(status_details.security_deposit_due_at) < new Date() ||
              (status_details.hours_remaining !== undefined &&
                  status_details.hours_remaining <= 0)
            : false;

    const qrFileName = vendor?.qr_code;
    const qrCodeUrl = qrFileName ? `/storage/qrcodes/${qrFileName}` : null;

    const handleDownloadQr = () => {
        if (!qrCodeUrl) return;
        const link = document.createElement('a');
        link.href = qrCodeUrl;
        link.download = `vendor-${auth.user.first_name.toLowerCase()}-qr-pass.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('QR Code download started.');
    };

    // Calculate metrics
    const rentalApplications =
        pending_applications_count ||
        (current_status === 'application_pending' ? 1 : 0);
    const activeStalls = activeRental ? 1 : 0;

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return 'N/A';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });
        } catch {
            return dateStr;
        }
    };

    const getDaysRemaining = (endDateStr?: string) => {
        if (!endDateStr) return null;
        try {
            const end = new Date(endDateStr).getTime();
            if (isNaN(end)) return null;
            const now = new Date().getTime();
            const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
            if (diff < 0) return `${Math.abs(diff)} d overdue`;
            if (diff === 0) return 'Ends today';
            return `${diff} days remaining`;
        } catch {
            return null;
        }
    };

    const getRaffleCountdown = (scheduledAt: string) => {
        try {
            const diffMs =
                new Date(scheduledAt).getTime() - new Date().getTime();
            if (diffMs <= 0) return 'Drawing soon / In progress';
            const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
            const days = Math.floor(totalHours / 24);
            const hours = totalHours % 24;
            const minutes = Math.floor(
                (diffMs % (1000 * 60 * 60)) / (1000 * 60),
            );
            if (days > 0) return `${days}d ${hours}h ${minutes}m remaining`;
            if (hours > 0) return `${hours}h ${minutes}m remaining`;
            return `${minutes}m remaining`;
        } catch {
            return null;
        }
    };

    const getGoogleCalendarUrl = (
        scheduledAt: string,
        stallNumber: string,
        establishmentName: string,
    ) => {
        try {
            const start = new Date(scheduledAt);
            const end = new Date(start.getTime() + 30 * 60 * 1000);
            const formatGCal = (d: Date) =>
                d.toISOString().replace(/-|:|\.\d\d\d/g, '');
            const title = encodeURIComponent(
                `MEEDO Stall #${stallNumber} Raffle Draw`,
            );
            const details = encodeURIComponent(
                `Digital raffle draw for stall #${stallNumber} (${establishmentName}) in MEEDO Market System.`,
            );
            const dates = `${formatGCal(start)}/${formatGCal(end)}`;
            return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dates}`;
        } catch {
            return '#';
        }
    };

    const handleDismissCancelledApplication = async (
        applicationId?: number,
    ) => {
        const targetId = applicationId || status_details?.application_id;
        if (!targetId) return;
        setIsDismissing(true);
        try {
            const csrfToken =
                (
                    document.querySelector(
                        'meta[name="csrf-token"]',
                    ) as HTMLMetaElement
                )?.content || '';
            const response = await fetch(
                `/vendor/rental-application/${targetId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': csrfToken,
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                    },
                },
            );
            const data = await response.json();
            if (data.success) {
                toast.success(
                    'Application notice cleared. You can now apply for a new stall.',
                );
                router.reload();
            } else {
                toast.error(
                    data.message || 'Failed to clear application notice.',
                );
            }
        } catch (err) {
            toast.error('An error occurred while clearing application notice.');
        } finally {
            setIsDismissing(false);
        }
    };

    return (
        <>
            <Head title="Dashboard" />

            {/* Welcome Celebration Modal for newly approved vendors */}
            <VendorApprovalModal
                vendor={vendor}
                hasActiveRental={!!activeRental}
            />

            <div className="p-3 sm:p-5 md:p-6 bg-slate-50/70 dark:bg-zinc-950 min-h-screen transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-5 sm:space-y-6">
                    {/* Page Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight [word-spacing:2px]">
                                    Hi {first_name}!
                                </h1>
                                <img
                                    src="/Images/waving-hand.svg"
                                    className="w-8 h-8 sm:w-9 sm:h-9 animate-bounce duration-1000"
                                    alt="Waving hand"
                                />
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 font-medium">
                                Here's an overview of your market operations
                                today and what you need to attend to.
                            </p>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 font-semibold shadow-2xs">
                            <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span>
                                {new Date().toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                })}
                            </span>
                        </div>
                    </div>

                    {/* Status Alert */}
                    {!isApproved && (
                        <div className="bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 rounded-2xl p-4 sm:p-4.5 text-amber-900 dark:text-amber-300 shadow-xs backdrop-blur-xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="p-2 rounded-xl bg-amber-500/20 shrink-0">
                                    <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-xs sm:text-sm">
                                        Account Pending Approval
                                    </h3>
                                    <p className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-400/90 mt-0.5 font-medium">
                                        Your account is currently{' '}
                                        {vendor?.approval_status || 'pending'}.
                                        Please submit your Letter of Intent to
                                        proceed.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {isApproved && !activeRental && (
                        <div className="bg-blue-500/10 dark:bg-blue-950/30 border border-blue-500/30 rounded-2xl p-4 sm:p-4.5 text-blue-900 dark:text-blue-300 shadow-xs backdrop-blur-xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="p-2 rounded-xl bg-blue-500/20 shrink-0">
                                    <Store className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-xs sm:text-sm">
                                        Ready to Apply for Stall
                                    </h3>
                                    <p className="text-[11px] sm:text-xs text-blue-800 dark:text-blue-400/90 mt-0.5 font-medium">
                                        Your account is approved! Apply for a
                                        stall rental to start your business.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* State-Specific Targeted Panel */}
                    {current_status === 'approved_without_application' && (
                        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-indigo-500/20 relative overflow-hidden group">
                            <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none group-hover:opacity-15 transition-opacity">
                                <Store className="w-56 h-56" />
                            </div>
                            <div className="max-w-xl space-y-4 relative z-10">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs font-semibold text-blue-300">
                                    ✨ Getting Started
                                </span>
                                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                    Welcome! Start Your Venture Today
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                                    You are officially approved as a vendor in
                                    Meedo Public Market! The next step is to
                                    apply for a stall. Explore our available
                                    market stalls and submit your application to
                                    reserve your spot.
                                </p>
                                <Link
                                    href="/vendor/rental-application"
                                    className="inline-flex"
                                >
                                    <Button className="bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold px-5 h-10 rounded-xl shadow-md cursor-pointer transition-all hover:scale-[1.02] active:scale-95">
                                        Find & Apply for a Stall{' '}
                                        <ArrowRight className="w-4 h-4 ml-2 text-indigo-600" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}

                    {(current_status === 'application_pending' ||
                        current_status === 'cancelled' ||
                        current_status === 'rejected') &&
                        status_details && (
                            <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl p-4 sm:p-5 shadow-2xs space-y-5">
                                {status_details.application_status ===
                                    'cancelled' ||
                                status_details.application_status ===
                                    'rejected' ? (
                                    <div className="bg-red-50/70 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl p-4 sm:p-5 shadow-xs">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                            <div className="flex items-start gap-3">
                                                <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border border-red-200/60 dark:border-red-800/50 shrink-0">
                                                    <XCircle className="w-5 h-5" />
                                                </div>
                                                <div className="space-y-1">
                                                    <h3 className="font-bold text-sm sm:text-base text-red-950 dark:text-red-200 flex items-center gap-2">
                                                        <span>
                                                            Application Not
                                                            Selected
                                                        </span>
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-200 text-red-800 dark:bg-red-900/80 dark:text-red-200 uppercase">
                                                            Cancelled
                                                        </span>
                                                    </h3>
                                                    <p className="text-xs sm:text-sm text-red-800/90 dark:text-red-300/90 leading-relaxed font-medium">
                                                        Your application for
                                                        Stall #
                                                        {
                                                            status_details.stall_number
                                                        }{' '}
                                                        (
                                                        {
                                                            status_details.establishment_name
                                                        }
                                                        ) was not selected as
                                                        another applicant was
                                                        chosen. You can clear
                                                        this application notice
                                                        to apply for another
                                                        available stall.
                                                    </p>
                                                </div>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={isDismissing}
                                                onClick={() =>
                                                    handleDismissCancelledApplication(
                                                        status_details.application_id,
                                                    )
                                                }
                                                className="bg-white dark:bg-slate-900 border-red-300 hover:bg-red-100 text-red-700 dark:text-red-300 text-xs font-bold h-9 px-4 rounded-lg shrink-0 self-start sm:self-center"
                                            >
                                                {isDismissing
                                                    ? 'Dismissing...'
                                                    : 'Dismiss & Apply for Another Stall'}
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-150 dark:border-gray-700/60 pb-3">
                                            <div className="space-y-0.5">
                                                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                                    Stall Application Status
                                                </h2>
                                                <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                                                    Applied for Stall #
                                                    {
                                                        status_details.stall_number
                                                    }{' '}
                                                    (
                                                    {
                                                        status_details.establishment_name
                                                    }
                                                    )
                                                </p>
                                            </div>
                                            <span className="w-fit px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-400">
                                                Under Review
                                            </span>
                                        </div>

                                        {/* Stepper Tracker */}
                                        <div className="py-4">
                                            <div className="relative flex items-center justify-between w-full max-w-xl mx-auto">
                                                {/* Stepper connector line */}
                                                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-100 dark:bg-gray-700 z-0" />
                                                <div
                                                    className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 transition-all duration-500 z-0"
                                                    style={{
                                                        width: status_details.has_conflict
                                                            ? '66%'
                                                            : status_details.application_status ===
                                                                'under_review'
                                                              ? '33%'
                                                              : '0%',
                                                    }}
                                                />

                                                {/* Steps */}
                                                {[
                                                    {
                                                        label: 'Submitted',
                                                        desc: 'Received',
                                                    },
                                                    {
                                                        label: 'Under Review',
                                                        desc: 'Verifying info',
                                                    },
                                                    {
                                                        label: 'Selection',
                                                        desc: status_details.has_conflict
                                                            ? status_details.scheduled_raffle_at
                                                                ? 'Raffle Scheduled'
                                                                : 'Raffle Required'
                                                            : 'Stall check',
                                                    },
                                                    {
                                                        label: 'Approved',
                                                        desc: 'Ready for lease',
                                                    },
                                                ].map((step, idx) => {
                                                    const isCompleted =
                                                        idx <
                                                        (status_details.has_conflict
                                                            ? 2
                                                            : status_details.application_status ===
                                                                'under_review'
                                                              ? 1
                                                              : 0);
                                                    const isActive =
                                                        idx ===
                                                        (status_details.has_conflict
                                                            ? 2
                                                            : status_details.application_status ===
                                                                'under_review'
                                                              ? 1
                                                              : 0);
                                                    const isConflictState =
                                                        idx === 2 &&
                                                        status_details.has_conflict;

                                                    return (
                                                        <div
                                                            key={idx}
                                                            className="flex flex-col items-center text-center space-y-1.5 z-10 relative"
                                                        >
                                                            <div
                                                                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                                                                    isCompleted
                                                                        ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                                                                        : isActive
                                                                          ? isConflictState
                                                                              ? 'bg-amber-500 border-amber-500 text-white animate-pulse'
                                                                              : 'bg-white dark:bg-gray-800 border-blue-600 text-blue-605 shadow-sm'
                                                                          : 'bg-white dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-400'
                                                                }`}
                                                            >
                                                                {isCompleted ? (
                                                                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                                                                ) : (
                                                                    <span className="text-xs font-bold">
                                                                        {idx +
                                                                            1}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div>
                                                                <span
                                                                    className={`block text-[11px] sm:text-xs font-bold ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-gray-400'}`}
                                                                >
                                                                    {step.label}
                                                                </span>
                                                                <span className="hidden sm:block text-[9px] text-slate-400 dark:text-slate-500 max-w-[100px]">
                                                                    {step.desc}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Conflict Info / Scheduled Event Card */}
                                        {status_details.has_conflict && (
                                            <>
                                                {status_details.scheduled_raffle_at ? (
                                                    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                                                        {/* Status Header */}
                                                        <div className="p-4 sm:p-5 md:p-6">
                                                            <div className="flex items-start gap-3 sm:gap-4">
                                                                {/* Icon */}
                                                                <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
                                                                    <Dices className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-600" />
                                                                </div>

                                                                {/* Heading */}
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <h4 className="text-sm sm:text-base md:text-lg font-bold text-slate-900">
                                                                            Raffle
                                                                            Scheduled
                                                                        </h4>

                                                                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-emerald-700 border border-emerald-100">
                                                                            Scheduled
                                                                        </span>
                                                                    </div>

                                                                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                                                        Stall #
                                                                        {
                                                                            status_details.stall_number
                                                                        }
                                                                        {status_details.establishment_name && (
                                                                            <>
                                                                                <span className="mx-1.5 text-slate-300">
                                                                                    •
                                                                                </span>
                                                                                {
                                                                                    status_details.establishment_name
                                                                                }
                                                                            </>
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            {/* Main Message */}
                                                            <div className="mt-5 sm:mt-6">
                                                                <h5 className="text-sm sm:text-base font-semibold text-slate-900">
                                                                    Your
                                                                    application
                                                                    is waiting
                                                                    for the
                                                                    raffle.
                                                                </h5>

                                                                <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-600">
                                                                    Several
                                                                    vendors
                                                                    applied for
                                                                    this stall.
                                                                    The Market
                                                                    Supervisor
                                                                    will conduct
                                                                    the raffle
                                                                    to determine
                                                                    the winner.
                                                                </p>
                                                            </div>

                                                            {/* Countdown */}
                                                            <div className="mt-4">
                                                                <div className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-100 px-3.5 py-3 sm:px-4">
                                                                    <div className="flex items-center gap-2.5">
                                                                        <Clock className="h-4 w-4 text-amber-600 shrink-0" />

                                                                        <div>
                                                                            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-amber-700">
                                                                                Raffle
                                                                                starts
                                                                                in
                                                                            </p>

                                                                            <p className="mt-0.5 text-sm sm:text-base font-bold text-amber-900">
                                                                                {getRaffleCountdown(
                                                                                    status_details.scheduled_raffle_at,
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Date & Time */}
                                                            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                                <div className="flex items-start gap-3">
                                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200">
                                                                        <Calendar className="h-4 w-4 text-emerald-600" />
                                                                    </div>

                                                                    <div className="min-w-0">
                                                                        <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                                            Raffle
                                                                            date
                                                                            &
                                                                            time
                                                                        </p>

                                                                        <p className="mt-1 text-sm sm:text-base font-bold text-slate-900">
                                                                            {new Date(
                                                                                status_details.scheduled_raffle_at,
                                                                            ).toLocaleString(
                                                                                'en-US',
                                                                                {
                                                                                    weekday:
                                                                                        'long',
                                                                                    month: 'long',
                                                                                    day: 'numeric',
                                                                                    year: 'numeric',
                                                                                },
                                                                            )}
                                                                        </p>

                                                                        <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-600">
                                                                            {new Date(
                                                                                status_details.scheduled_raffle_at,
                                                                            ).toLocaleString(
                                                                                'en-US',
                                                                                {
                                                                                    hour: 'numeric',
                                                                                    minute: '2-digit',
                                                                                },
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Calendar Button */}
                                                            <div className="mt-4">
                                                                <a
                                                                    href={getGoogleCalendarUrl(
                                                                        status_details.scheduled_raffle_at,
                                                                        status_details.stall_number,
                                                                        status_details.establishment_name,
                                                                    )}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="block w-full"
                                                                >
                                                                    <Button
                                                                        type="button"
                                                                        size="sm"
                                                                        className="h-11 w-full rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98] flex items-center justify-center gap-2"
                                                                    >
                                                                        <Calendar className="h-4 w-4" />
                                                                        Add to
                                                                        Google
                                                                        Calendar
                                                                    </Button>
                                                                </a>
                                                            </div>

                                                            {/* Helpful Information */}
                                                            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3">
                                                                <div className="mt-0.5 shrink-0">
                                                                    <Info className="h-4 w-4 text-slate-400" />
                                                                </div>

                                                                <p className="text-xs leading-5 text-slate-500">
                                                                    The Market
                                                                    Supervisor
                                                                    will conduct
                                                                    the raffle
                                                                    at the
                                                                    scheduled
                                                                    time. You
                                                                    will be
                                                                    notified
                                                                    once the
                                                                    result is
                                                                    available.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="rounded-2xl border border-amber-200 bg-white shadow-sm overflow-hidden">
                                                        {/* Waiting Status */}
                                                        <div className="p-4 sm:p-5 md:p-6">
                                                            <div className="flex items-start gap-3 sm:gap-4">
                                                                {/* Icon */}
                                                                <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 border border-amber-100">
                                                                    <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-amber-600" />
                                                                </div>

                                                                {/* Heading */}
                                                                <div className="min-w-0 flex-1">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <h4 className="text-sm sm:text-base md:text-lg font-bold text-slate-900">
                                                                            Raffle
                                                                            Required
                                                                        </h4>

                                                                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[10px] sm:text-xs font-semibold text-amber-700 border border-amber-100">
                                                                            Waiting
                                                                        </span>
                                                                    </div>

                                                                    <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                                                        Stall #
                                                                        {
                                                                            status_details.stall_number
                                                                        }
                                                                        {status_details.establishment_name && (
                                                                            <>
                                                                                <span className="mx-1.5 text-slate-300">
                                                                                    •
                                                                                </span>
                                                                                {
                                                                                    status_details.establishment_name
                                                                                }
                                                                            </>
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            {/* Main Message */}
                                                            <div className="mt-5 sm:mt-6">
                                                                <h5 className="text-sm sm:text-base font-semibold text-slate-900">
                                                                    Several
                                                                    vendors
                                                                    applied for
                                                                    this stall.
                                                                </h5>

                                                                <p className="mt-1.5 text-xs sm:text-sm leading-6 text-slate-600">
                                                                    A raffle is
                                                                    required to
                                                                    determine
                                                                    who will
                                                                    receive the
                                                                    stall. Your
                                                                    application
                                                                    is still
                                                                    active while
                                                                    waiting for
                                                                    the raffle.
                                                                </p>
                                                            </div>

                                                            {/* What Happens Next */}
                                                            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                                    What happens
                                                                    next?
                                                                </p>

                                                                <div className="mt-3 space-y-3">
                                                                    <div className="flex items-start gap-3">
                                                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                                            1
                                                                        </div>

                                                                        <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600">
                                                                            The
                                                                            Market
                                                                            Supervisor
                                                                            schedules
                                                                            the
                                                                            raffle.
                                                                        </p>
                                                                    </div>

                                                                    <div className="flex items-start gap-3">
                                                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                                            2
                                                                        </div>

                                                                        <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600">
                                                                            The
                                                                            raffle
                                                                            is
                                                                            conducted
                                                                            to
                                                                            select
                                                                            the
                                                                            winner.
                                                                        </p>
                                                                    </div>

                                                                    <div className="flex items-start gap-3">
                                                                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[11px] font-bold text-emerald-700">
                                                                            3
                                                                        </div>

                                                                        <p className="pt-0.5 text-xs sm:text-sm leading-5 text-slate-600">
                                                                            You
                                                                            will
                                                                            be
                                                                            notified
                                                                            once
                                                                            the
                                                                            raffle
                                                                            result
                                                                            is
                                                                            available.
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Notice */}
                                                            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 border border-amber-100">
                                                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

                                                                <p className="text-xs leading-5 text-amber-800">
                                                                    The raffle
                                                                    schedule has
                                                                    not been
                                                                    announced
                                                                    yet. Please
                                                                    check your
                                                                    application
                                                                    status again
                                                                    later.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                    {current_status ===
                        'application_approved_pending_deposit' &&
                        status_details && (
                            <div
                                className={`bg-white dark:bg-gray-800 border-2 ${
                                    isDepositOverdue
                                        ? 'border-red-500/80 dark:border-red-600/80'
                                        : 'border-amber-550/85 dark:border-amber-600/80'
                                } rounded-xl p-4 sm:p-5 shadow-md space-y-4`}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-gray-700/60 pb-3">
                                    <div className="space-y-0.5">
                                        <h2
                                            className={`text-sm sm:text-base font-bold ${
                                                isDepositOverdue
                                                    ? 'text-red-700 dark:text-red-400'
                                                    : 'text-amber-900 dark:text-amber-400'
                                            } flex items-center gap-1.5`}
                                        >
                                            <AlertCircle
                                                className={`w-5 h-5 ${
                                                    isDepositOverdue
                                                        ? 'text-red-600 animate-bounce'
                                                        : 'text-amber-500 animate-pulse'
                                                }`}
                                            />{' '}
                                            {isDepositOverdue
                                                ? 'Stall Reserved — Deposit Overdue'
                                                : 'Stall Reserved — Action Required'}
                                        </h2>
                                        <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                                            Stall #{status_details.stall_number}{' '}
                                            ({status_details.establishment_name}
                                            )
                                        </p>
                                    </div>
                                    <span
                                        className={`w-fit px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            isDepositOverdue
                                                ? 'bg-red-100 border border-red-300 text-red-700 dark:bg-red-950/60 dark:border-red-800 dark:text-red-300 font-bold animate-pulse'
                                                : 'bg-amber-50 border border-amber-250 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800/65'
                                        }`}
                                    >
                                        {isDepositOverdue
                                            ? 'OVERDUE — Reservation at Risk'
                                            : 'Awaiting Deposit'}
                                    </span>
                                </div>

                                {isDepositOverdue && (
                                    <div className="rounded-xl border border-red-300 bg-red-50/90 dark:bg-red-950/40 p-3.5 text-xs text-red-900 dark:text-red-200 font-semibold space-y-1">
                                        <div className="flex items-center gap-2 font-bold text-red-800 dark:text-red-100">
                                            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                                            <span>
                                                Urgent: Your 5-day security
                                                deposit deadline has passed!
                                            </span>
                                        </div>
                                        <p className="text-[11px] font-normal leading-relaxed text-red-800/90 dark:text-red-300">
                                            Please visit the Market Revenue
                                            Collector office to settle your
                                            deposit immediately. Unsettled stall
                                            reservations are subject to
                                            automatic revocation and
                                            re-allocation.
                                        </p>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Left: Info */}
                                    <div className="space-y-3 text-xs leading-relaxed text-slate-650 dark:text-slate-350 font-medium">
                                        <p>
                                            Your application is approved and
                                            Stall #{status_details.stall_number}{' '}
                                            has been reserved for you! To
                                            activate your lease, please settle
                                            the security deposit.
                                        </p>
                                        <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/40 rounded-xl p-3.5 space-y-2">
                                            <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-300">
                                                <span>
                                                    Security Deposit Amount:
                                                </span>
                                                <strong className="text-slate-900 dark:text-white font-bold text-sm">
                                                    ₱
                                                    {Number(
                                                        status_details.monthly_rent,
                                                    ).toLocaleString()}
                                                </strong>
                                            </div>
                                            <div className="flex justify-between items-center text-xs text-rose-605 dark:text-rose-450 font-bold border-t border-amber-200/45 pt-2">
                                                <span>Payment Deadline:</span>
                                                <span>
                                                    {formatDate(
                                                        status_details.security_deposit_due_at,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Countdown & QR */}
                                    <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-4">
                                        <div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                                Time Remaining
                                            </span>
                                            <LiveDepositCountdown
                                                dueAt={
                                                    status_details.security_deposit_due_at
                                                }
                                            />
                                            {/* Progress bar */}
                                            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
                                                <div
                                                    className="bg-amber-500 h-full rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${Math.min(100, (status_details.hours_remaining / 120) * 100)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-2">
                                            {vendor?.qr_code && (
                                                <Button
                                                    onClick={() =>
                                                        setQrModalOpen(true)
                                                    }
                                                    className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg h-9.5 cursor-pointer shadow-xs border border-transparent transition-all active:scale-95"
                                                >
                                                    <QrCode className="w-4 h-4 mr-1.5" />{' '}
                                                    Show QR Pass to Clerk
                                                </Button>
                                            )}
                                            <Link
                                                href="/vendor/rental-application"
                                                className="w-fit"
                                            >
                                                <Button
                                                    variant="outline"
                                                    className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-350 text-xs font-semibold h-9.5 rounded-lg px-3 cursor-pointer"
                                                >
                                                    View App
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    {/* Occupied Active Lease metrics cards & details */}
                    {current_status === 'occupied_active_lease' && (
                        <>
                            {pending_application_details?.has_conflict &&
                                pending_application_details?.scheduled_raffle_at && (
                                    <div className="bg-blue-100/90 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5 relative overflow-hidden mb-3">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/80 dark:bg-blue-400/80" />

                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50 shrink-0">
                                                    <Dices className="w-4.5 h-4.5" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                                        <span>
                                                            Digital Raffle
                                                            Scheduled
                                                        </span>
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-200/70 text-blue-800 dark:bg-blue-900/70 dark:text-blue-200 uppercase tracking-wide">
                                                            Confirmed
                                                        </span>
                                                    </h4>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                                                        Stall #
                                                        {
                                                            pending_application_details.stall_number
                                                        }{' '}
                                                        •{' '}
                                                        {
                                                            pending_application_details.establishment_name
                                                        }
                                                    </p>
                                                </div>
                                            </div>

                                            {pending_application_details.scheduled_raffle_at && (
                                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-100/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-300/70 dark:border-amber-800/60 shrink-0 self-start sm:self-auto">
                                                    <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                                                    {getRaffleCountdown(
                                                        pending_application_details.scheduled_raffle_at,
                                                    )}
                                                </span>
                                            )}
                                        </div>

                                        <div className="bg-white/90 dark:bg-slate-900/70 rounded-lg p-3 sm:p-3.5 border border-blue-200/60 dark:border-blue-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div className="space-y-0.5">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                                                    Scheduled Draw Date & Time
                                                </span>
                                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                    {new Date(
                                                        pending_application_details.scheduled_raffle_at,
                                                    ).toLocaleString('en-US', {
                                                        weekday: 'short',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                        hour: 'numeric',
                                                        minute: '2-digit',
                                                    })}
                                                </span>
                                            </div>

                                            <a
                                                href={getGoogleCalendarUrl(
                                                    pending_application_details.scheduled_raffle_at,
                                                    pending_application_details.stall_number,
                                                    pending_application_details.establishment_name,
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full sm:w-auto"
                                            >
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="w-full sm:w-auto h-8.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3.5 shadow-xs border border-blue-700/50 cursor-pointer transition-colors"
                                                >
                                                    <Calendar className="w-3.5 h-3.5 mr-1.5" />
                                                    Add to Calendar
                                                </Button>
                                            </a>
                                        </div>

                                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                            The Market Supervisor will execute
                                            the raffle draw at the scheduled
                                            time. Results will be published
                                            immediately after the draw.
                                        </p>
                                    </div>
                                )}

                            <Deferred
                                data="billing_summary"
                                fallback={<VendorDashboardSkeleton />}
                            >
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                    {/* Card 1: Applications */}
                                    <div className="relative bg-gradient-to-br from-blue-50/90 via-blue-50/50 to-indigo-50/80 dark:from-blue-950/40 dark:via-blue-950/20 dark:to-indigo-950/40 border border-blue-200/80 dark:border-blue-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600"></div>
                                        <FileText className="absolute -bottom-3 -right-3 w-16 h-16 text-blue-600/10 dark:text-blue-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                                        <div className="flex items-center justify-between gap-1 z-10">
                                            <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                                                <FileText className="w-4 h-4" />
                                            </div>
                                            <Link
                                                href="/vendor/rental-application"
                                                className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-blue-200/60 dark:border-blue-800/60"
                                                title="View Applications"
                                            >
                                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>

                                        <div className="z-10 mt-2">
                                            <p className="text-[10px] sm:text-[11px] font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
                                                Applications
                                            </p>
                                            <div className="flex items-baseline gap-1 mt-0.5">
                                                <p className="text-xl sm:text-2xl font-black font-mono text-blue-950 dark:text-blue-50">
                                                    {rentalApplications}
                                                </p>
                                            </div>
                                            <p className="text-[10px] sm:text-[11px] text-blue-700 dark:text-blue-300/80 mt-0.5 truncate font-medium">
                                                Rental applications
                                            </p>
                                        </div>
                                    </div>

                                    {/* Card 2: Active Stall */}
                                    <div className="relative bg-gradient-to-br from-purple-50/90 via-purple-50/50 to-fuchsia-50/80 dark:from-purple-950/40 dark:via-purple-950/20 dark:to-fuchsia-950/40 border border-purple-200/80 dark:border-purple-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-purple-600"></div>
                                        <Store className="absolute -bottom-3 -right-3 w-16 h-16 text-purple-600/10 dark:text-purple-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                                        <div className="flex items-center justify-between gap-1 z-10">
                                            <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 shrink-0">
                                                <Store className="w-4 h-4" />
                                            </div>
                                            {activeRental && (
                                                <Link
                                                    href={route(
                                                        'vendor.mystall.index',
                                                    )}
                                                    className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-purple-200/60 dark:border-purple-800/60"
                                                    title="View Stall Details"
                                                >
                                                    <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                                </Link>
                                            )}
                                        </div>

                                        <div className="z-10 mt-2">
                                            <p className="text-[10px] sm:text-[11px] font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider">
                                                Active Stall
                                            </p>
                                            <div className="flex items-baseline gap-1 mt-0.5">
                                                <p className="text-xl sm:text-2xl font-black font-mono text-purple-950 dark:text-purple-50">
                                                    {activeStalls}
                                                </p>
                                            </div>
                                            <p className="text-[10px] sm:text-[11px] text-purple-700 dark:text-purple-300/80 mt-0.5 truncate font-medium">
                                                {activeRental
                                                    ? `Stall #${activeRental.stall_number}`
                                                    : 'No active stall'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Card 3: Current Balance */}
                                    <div className="relative bg-gradient-to-br from-amber-50/90 via-amber-50/50 to-yellow-50/80 dark:from-amber-950/40 dark:via-amber-950/20 dark:to-yellow-950/40 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-amber-600"></div>
                                        <PesoSign className="absolute -bottom-3 -right-3 w-16 h-16 text-amber-600/10 dark:text-amber-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                                        <div className="flex items-center justify-between gap-1 z-10">
                                            <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0">
                                                <PesoSign className="w-4 h-4" />
                                            </div>
                                            <Link
                                                href="/vendor/billing"
                                                className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-amber-800 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-amber-200/60 dark:border-amber-800/60"
                                                title="View Bills & Payments"
                                            >
                                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>

                                        <div className="z-10 mt-2">
                                            <p className="text-[10px] sm:text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                                                Current Balance
                                            </p>
                                            <div className="flex items-baseline gap-1 mt-0.5">
                                                <p className="text-xl sm:text-2xl font-black font-mono text-amber-950 dark:text-amber-50 truncate">
                                                    ₱
                                                    {(
                                                        billing_summary?.current_balance ??
                                                        0
                                                    ).toLocaleString()}
                                                </p>
                                            </div>
                                            <p className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-300/80 mt-0.5 truncate font-medium">
                                                Unpaid amount
                                            </p>
                                        </div>
                                    </div>

                                    {/* Card 4: Overdue Bills */}
                                    <div className="relative bg-gradient-to-br from-rose-50/90 via-rose-50/50 to-red-50/80 dark:from-rose-950/40 dark:via-rose-950/20 dark:to-red-950/40 border border-rose-200/80 dark:border-rose-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600"></div>
                                        <AlertTriangle className="absolute -bottom-3 -right-3 w-16 h-16 text-rose-600/10 dark:text-rose-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                                        <div className="flex items-center justify-between gap-1 z-10">
                                            <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 shrink-0">
                                                <AlertTriangle className="w-4 h-4" />
                                            </div>
                                            <Link
                                                href="/vendor/billing/bills"
                                                className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-rose-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-rose-200/60 dark:border-rose-800/60"
                                                title="View Overdue Bills"
                                            >
                                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>

                                        <div className="z-10 mt-2">
                                            <p className="text-[10px] sm:text-[11px] font-bold text-rose-900 dark:text-rose-300 uppercase tracking-wider">
                                                Overdue Bills
                                            </p>
                                            <div className="flex items-baseline gap-1 mt-0.5">
                                                <p className="text-xl sm:text-2xl font-black font-mono text-rose-950 dark:text-rose-50">
                                                    {billing_summary?.overdue_bills_count ??
                                                        0}
                                                </p>
                                            </div>
                                            <p className="text-[10px] sm:text-[11px] text-rose-700 dark:text-rose-300/80 mt-0.5 truncate font-medium">
                                                {(billing_summary?.overdue_bills_count ??
                                                    0) > 0
                                                    ? 'Needs payment'
                                                    : 'All clear'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Deferred>
                        </>
                    )}

                    {/* CONTENT ROWS */}
                    <div className="grid grid-cols-1 gap-5">
                        {/* Quick Actions */}
                        <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl shadow-2xs border border-slate-200/80 dark:border-zinc-800 transition-colors duration-300">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm tracking-tight">
                                    Quick Actions
                                </h2>
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                                {current_status ===
                                    'approved_without_application' && (
                                    <Link
                                        href="/vendor/rental-application"
                                        className="flex items-center gap-3 p-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl border border-indigo-200/60 dark:border-indigo-900/40 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/40 hover:border-indigo-300 transition-all duration-200 cursor-pointer group"
                                    >
                                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                                            <Store className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                                Apply for Stall
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                                Start application
                                            </p>
                                        </div>
                                    </Link>
                                )}
                                {isApproved && (
                                    <Link
                                        href="/vendor/billing"
                                        className="flex items-center gap-3 p-3 bg-blue-50/60 dark:bg-blue-950/20 rounded-xl border border-blue-200/60 dark:border-blue-900/40 hover:bg-blue-100/70 dark:hover:bg-blue-950/40 hover:border-blue-300 transition-all duration-200 cursor-pointer group"
                                    >
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                                            <Receipt className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                                Bills & Payments
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                                View active invoices
                                            </p>
                                        </div>
                                    </Link>
                                )}
                                {isApproved && (
                                    <Link
                                        href={route(
                                            'vendor.payment-history.index',
                                        )}
                                        className="flex items-center gap-3 p-3 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/40 hover:border-emerald-300 transition-all duration-200 cursor-pointer group"
                                    >
                                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                                            <Receipt className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                                Payment History
                                            </p>
                                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                                View billing records
                                            </p>
                                        </div>
                                    </Link>
                                )}
                                <Link
                                    href={route('vendor.mystall.index')}
                                    className="flex items-center gap-3 p-3 bg-purple-50/60 dark:bg-purple-950/20 rounded-xl border border-purple-200/60 dark:border-purple-900/40 hover:bg-purple-100/70 dark:hover:bg-purple-950/40 hover:border-purple-300 transition-all duration-200 cursor-pointer group"
                                >
                                    <div className="p-2 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                                        <Store className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                            My Stall
                                        </p>
                                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                            Stall workspace
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* RECENT ACTIVITY - FULL WIDTH */}
                    <CompactRecentActivities limit={5} />
                </div>
            </div>

            {/* QR Pass Details Dialog */}
            <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
                <DialogContent className="p-5 max-w-sm rounded-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
                    <DialogHeader className="flex flex-row justify-between items-center pb-2">
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                            Payment QR Pass
                        </DialogTitle>
                        <Button
                            onClick={() => setQrModalOpen(false)}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-800 cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </DialogHeader>
                    {vendor?.qr_code && (
                        <div className="flex flex-col items-center py-4 space-y-4">
                            <div className="border border-slate-250 dark:border-slate-700 bg-white p-4 rounded-xl shadow-xs">
                                <img
                                    src={`/storage/qrcodes/${vendor.qr_code}`}
                                    alt="Vendor QR Pass"
                                    className="w-48 h-48 object-contain"
                                />
                            </div>
                            <div className="text-center space-y-1">
                                <h4 className="text-sm font-bold text-slate-955 dark:text-white">
                                    {vendor.first_name} {vendor.last_name}
                                </h4>
                                {status_details?.stall_number ? (
                                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                        Stall #{status_details.stall_number}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        Stall not assigned
                                    </p>
                                )}
                            </div>
                            <Button
                                onClick={handleDownloadQr}
                                className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg h-9 shadow-xs cursor-pointer transition-colors"
                            >
                                <Download className="w-3.5 h-3.5 mr-1.5" />{' '}
                                Download Pass
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
            {current_status === 'application_approved_pending_deposit' && (
                <WinnerCongratulationsModal
                    vendor={auth.user.vendor}
                    statusDetails={status_details}
                />
            )}
            {(current_status === 'cancelled' ||
                current_status === 'rejected' ||
                status_details?.application_status === 'rejected' ||
                pending_application_details?.application_status === 'rejected') && (
                <ApplicationUnselectedModal
                    vendor={auth.user.vendor}
                    statusDetails={status_details || pending_application_details}
                    onDismissAndApply={() =>
                        handleDismissCancelledApplication(
                            (status_details || pending_application_details)?.application_id,
                        )
                    }
                    isDismissing={isDismissing}
                />
            )}
        </>
    );
}

VendorDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorDashboard;
