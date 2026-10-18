import { Head, Link, router } from '@inertiajs/react';
import { AlertCircle, Calendar, Clock, Dices, Info } from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { toast } from 'sonner';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

import BillingMetricsGrid from './components/dashboard/BillingMetricsGrid';
import GettingStartedBanner from './components/dashboard/GettingStartedBanner';
import SecurityDepositCountdownCard from './components/dashboard/SecurityDepositCountdownCard';

// Lazy-load non-immediate & conditional modals so they don't block initial render
const PaymentQrPassModal = React.lazy(
    () => import('./components/dashboard/PaymentQrPassModal'),
);
const PaymentReceivedCelebrationModal = React.lazy(
    () => import('./components/PaymentReceivedCelebrationModal'),
);
const VendorApprovalModal = React.lazy(
    () => import('./components/VendorApprovalModal'),
);
const WinnerCongratulationsModal = React.lazy(
    () => import('./components/WinnerCongratulationsModal'),
);

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
];

export interface ActiveRentalItem {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    establishment_name: string;
    section_name: string;
    rental_status: string;
    monthly_rent: number;
    current_balance: number;
    payment_status: string;
    start_date: string | null;
    end_date: string | null;
    next_bill_due_date: string | null;
}

export interface PendingDepositItem {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    establishment_name: string;
    section_name: string;
    monthly_rent: number;
    security_deposit_due_at: string | null;
    hours_remaining: number;
    days_remaining: number;
}

export interface ActiveApplicationItem {
    application_id: number;
    stall_id: number;
    application_status: string;
    submitted_at: string | null;
    stall_number: string;
    establishment_name: string;
    section_name: string;
    has_conflict: boolean;
    competing_count: number;
    scheduled_raffle_at: string | null;
}

export interface HistoricalApplicationItem {
    application_id: number;
    stall_id: number;
    application_status: string;
    stall_number: string;
    establishment_name: string;
    rejection_reason?: string | null;
    reviewed_at?: string | null;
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
    status_details: any;
    active_stalls?: ActiveRentalItem[];
    pending_deposits?: PendingDepositItem[];
    active_applications?: ActiveApplicationItem[];
    historical_applications?: HistoricalApplicationItem[];
    pending_application_details?: ActiveApplicationItem | null;
    pending_applications_count?: number;
    billing_summary: {
        current_balance: number;
        overdue_bills_count: number;
        total_paid: number;
    };
    [key: string]: unknown;
}

function VendorDashboard({
    auth,
    current_status,
    status_details,
    active_stalls = [],
    pending_deposits = [],
    active_applications = [],
    historical_applications = [],
    pending_application_details,
    pending_applications_count = 0,
    billing_summary,
}: VendorDashboardProps) {
    const vendor = auth.user.vendor;
    const first_name = vendor?.first_name || auth.user.first_name || 'Vendor';
    const isApproved = vendor?.approval_status === 'approved';

    // Consolidate collections
    const activeStallList =
        active_stalls.length > 0
            ? active_stalls
            : current_status === 'occupied_active_lease' && status_details
              ? [status_details]
              : [];

    const pendingDepositList =
        pending_deposits.length > 0
            ? pending_deposits
            : current_status === 'application_approved_pending_deposit' &&
                status_details
              ? [status_details]
              : [];

    const activeApplicationList =
        active_applications.length > 0
            ? active_applications
            : current_status === 'application_pending' && status_details
              ? [status_details]
              : [];

    const [selectedStallForQr, setSelectedStallForQr] = useState<any>(null);
    const [qrModalOpen, setQrModalOpen] = useState(false);
    const [isDismissing, setIsDismissing] = useState(false);

    const handleOpenQrModal = (stall?: any) => {
        setSelectedStallForQr(
            stall || activeStallList[0] || status_details || null,
        );
        setQrModalOpen(true);
    };

    const formatDate = (dateStr?: string | null) => {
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
        const targetId =
            applicationId ||
            historical_applications[0]?.application_id ||
            status_details?.application_id;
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
                toast.success('Notice cleared.');
                router.reload();
            } else {
                toast.error(data.message || 'Failed to clear notice.');
            }
        } catch {
            toast.error('An error occurred while clearing notice.');
        } finally {
            setIsDismissing(false);
        }
    };

    // Calculate metrics
    const totalApplicationsCount =
        activeApplicationList.length || pending_applications_count;
    const totalActiveStallsCount = activeStallList.length;

    // Primary raffle notification check
    const primaryRaffleApp =
        activeApplicationList.find(
            (app) => app.has_conflict && app.scheduled_raffle_at,
        ) || pending_application_details;

    return (
        <>
            <Head title="Dashboard" />

            {/* Welcome Celebration Modal for newly approved vendors */}
            <Suspense fallback={null}>
                <VendorApprovalModal
                    vendor={vendor}
                    hasActiveRental={totalActiveStallsCount > 0}
                />
            </Suspense>

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 pb-16 sm:p-1.5 sm:pb-20 md:p-2 md:pb-16 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5 pb-6 sm:pb-8">
                    {/* Page Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight [word-spacing:2px]">
                                    Hi {first_name}!
                                </h1>
                                <img
                                    src="/Images/waving-hand.svg"
                                    className="w-7 h-7 sm:w-8 sm:h-8"
                                    alt="Waving hand"
                                />
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 font-medium">
                                Here's an overview of your market operations
                                today and what you need to attend to.
                            </p>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 font-semibold shadow-xs">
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

                    {/* Account Approval Status Alert */}
                    {!isApproved && (
                        <div className="bg-amber-50/90 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-900/50 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 text-amber-900 dark:text-amber-300 shadow-xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-300/60 dark:border-amber-800/50 shrink-0">
                                    <AlertCircle className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-xs sm:text-sm">
                                        Account Pending Approval
                                    </h3>
                                    <p className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-400/90 mt-0.5 font-medium">
                                        Your account is currently{' '}
                                        {vendor?.approval_status || 'pending'}.
                                        Please submit your Letter of Intent to
                                        activate full vendor services.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Pending Deposits Section (Reservations awaiting initial deposit) */}
                    {pendingDepositList.map((pDeposit) => (
                        <SecurityDepositCountdownCard
                            key={pDeposit.rental_id}
                            statusDetails={pDeposit}
                            isDepositOverdue={false}
                            hasQrCode={!!vendor?.qr_code}
                            onOpenQrModal={() => handleOpenQrModal(pDeposit)}
                            formatDate={formatDate}
                        />
                    ))}

                    {/* Digital Raffle Notice if scheduled */}
                    {primaryRaffleApp?.has_conflict &&
                        primaryRaffleApp?.scheduled_raffle_at && (
                            <div className="bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600 dark:bg-blue-400" />
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="flex items-center gap-2.5">
                                        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50 shrink-0">
                                            <Dices className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                                <span>
                                                    Digital Raffle Draw
                                                    Scheduled
                                                </span>
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-200/70 text-blue-800 dark:bg-blue-900/70 dark:text-blue-200 uppercase">
                                                    Confirmed
                                                </span>
                                            </h4>
                                            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                                                Stall #
                                                {primaryRaffleApp.stall_number}{' '}
                                                •{' '}
                                                {
                                                    primaryRaffleApp.establishment_name
                                                }
                                            </p>
                                        </div>
                                    </div>
                                    {primaryRaffleApp.scheduled_raffle_at && (
                                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-100/90 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-300/70 dark:border-amber-800/60 shrink-0 self-start sm:self-auto">
                                            <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                                            {getRaffleCountdown(
                                                primaryRaffleApp.scheduled_raffle_at,
                                            )}
                                        </span>
                                    )}
                                </div>
                                <div className="bg-white/80 dark:bg-slate-900/70 rounded-xl p-3 border border-blue-200/60 dark:border-blue-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="space-y-0.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                                            Scheduled Draw Time
                                        </span>
                                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                                            {new Date(
                                                primaryRaffleApp.scheduled_raffle_at,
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
                                            primaryRaffleApp.scheduled_raffle_at,
                                            primaryRaffleApp.stall_number,
                                            primaryRaffleApp.establishment_name,
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full sm:w-auto"
                                    >
                                        <Button
                                            type="button"
                                            size="sm"
                                            className="w-full sm:w-auto h-8 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 shadow-2xs cursor-pointer"
                                        >
                                            <Calendar className="w-3.5 h-3.5 mr-1" />
                                            Add to Calendar
                                        </Button>
                                    </a>
                                </div>
                            </div>
                        )}

                    {/* Historical / Unselected Application Notification (Task 1.2 Non-Blocking) */}
                    {activeApplicationList.length === 0 &&
                        historical_applications.length > 0 && (
                            <div className="bg-slate-50 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-xs">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 shrink-0">
                                            <Info className="w-4 h-4" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                                Application Update: Stall #
                                                {
                                                    historical_applications[0]
                                                        .stall_number
                                                }{' '}
                                                (
                                                {
                                                    historical_applications[0]
                                                        .establishment_name
                                                }
                                                )
                                            </h4>
                                            <p className="text-xs text-slate-600 dark:text-zinc-400 font-medium">
                                                {historical_applications[0]
                                                    .rejection_reason ||
                                                    'This stall was allocated to another applicant or cancelled. You can browse and apply for other available stalls anytime.'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                                        <Link href="/vendor/rental-application">
                                            <Button
                                                type="button"
                                                size="sm"
                                                className="h-8 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 rounded-lg cursor-pointer"
                                            >
                                                Apply for Available Stall
                                            </Button>
                                        </Link>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={isDismissing}
                                            onClick={() =>
                                                handleDismissCancelledApplication(
                                                    historical_applications[0]
                                                        .application_id,
                                                )
                                            }
                                            className="h-8 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer"
                                        >
                                            Dismiss
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                    {/* First-time Approved Vendor Getting Started (Only when 0 stalls, 0 deposits, 0 active apps) */}
                    {isApproved &&
                        activeStallList.length === 0 &&
                        pendingDepositList.length === 0 &&
                        activeApplicationList.length === 0 && (
                            <GettingStartedBanner />
                        )}

                    {/* Consolidated Financial & Operational Metrics (4-stat grid + Quick Actions) */}
                    <BillingMetricsGrid
                        rentalApplications={totalApplicationsCount}
                        activeStalls={totalActiveStallsCount}
                        activeRental={activeStallList[0] || null}
                        billingSummary={billing_summary}
                        currentStatus={current_status}
                        isApproved={isApproved}
                    />

                    {/* Recent Activity Stream */}
                    <CompactRecentActivities limit={5} />
                </div>
            </div>

            {/* QR Pass Details Dialog - Render on demand only */}
            {qrModalOpen && (
                <Suspense fallback={null}>
                    <PaymentQrPassModal
                        open={qrModalOpen}
                        onOpenChange={setQrModalOpen}
                        vendor={vendor}
                        statusDetails={
                            selectedStallForQr ||
                            activeStallList[0] ||
                            status_details
                        }
                        qrCodeUrl={
                            selectedStallForQr?.qr_code ||
                            (selectedStallForQr?.rental_id
                                ? `/storage/qrcodes/stall_rental_${selectedStallForQr.rental_id}.svg`
                                : undefined)
                        }
                        userFirstName={auth.user.first_name}
                    />
                </Suspense>
            )}

            {/* Winner Congratulations Modal */}
            {current_status === 'application_approved_pending_deposit' && (
                <Suspense fallback={null}>
                    <WinnerCongratulationsModal
                        vendor={auth.user.vendor}
                        statusDetails={status_details}
                    />
                </Suspense>
            )}

            {/* Payment Received Celebration Modal */}
            <Suspense fallback={null}>
                <PaymentReceivedCelebrationModal
                    vendorId={auth.user.vendor?.vendor_id}
                    billingSummary={billing_summary}
                />
            </Suspense>
        </>
    );
}

VendorDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorDashboard;
