import { Head, router } from '@inertiajs/react';
import { AlertCircle, Calendar, Clock, Dices, Store } from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { toast } from 'sonner';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

import ApplicationStatusTrackerCard from './components/dashboard/ApplicationStatusTrackerCard';
import BillingMetricsGrid from './components/dashboard/BillingMetricsGrid';
import GettingStartedBanner from './components/dashboard/GettingStartedBanner';
import SecurityDepositCountdownCard from './components/dashboard/SecurityDepositCountdownCard';

// Lazy-load non-immediate & conditional modals so they don't block initial mobile render
const ApplicationUnselectedModal = React.lazy(
    () => import('./components/ApplicationUnselectedModal'),
);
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

    const isDepositOverdue =
        current_status === 'application_approved_pending_deposit' &&
        status_details?.security_deposit_due_at
            ? new Date(status_details.security_deposit_due_at) < new Date() ||
              (status_details.hours_remaining !== undefined &&
                  status_details.hours_remaining <= 0)
            : false;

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
            <Suspense fallback={null}>
                <VendorApprovalModal
                    vendor={vendor}
                    hasActiveRental={!!activeRental}
                />
            </Suspense>

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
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
                        <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 text-xs text-slate-600 dark:text-zinc-400 font-semibold shadow-xs">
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
                        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-900/50 rounded-2xl p-4 sm:p-5 text-amber-900 dark:text-amber-300 shadow-xs backdrop-blur-xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-300/60 dark:border-amber-800/50 shrink-0">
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
                        <div className="bg-blue-50/80 dark:bg-blue-950/30 border border-blue-300/70 dark:border-blue-900/50 rounded-2xl p-4 sm:p-5 text-blue-900 dark:text-blue-300 shadow-xs backdrop-blur-xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-blue-500/15 border border-blue-300/60 dark:border-blue-800/50 shrink-0">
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
                        <GettingStartedBanner />
                    )}

                    {(current_status === 'application_pending' ||
                        current_status === 'cancelled' ||
                        current_status === 'rejected') && (
                        <ApplicationStatusTrackerCard
                            statusDetails={status_details}
                            isDismissing={isDismissing}
                            onDismissCancelledApplication={
                                handleDismissCancelledApplication
                            }
                            getRaffleCountdown={getRaffleCountdown}
                            getGoogleCalendarUrl={getGoogleCalendarUrl}
                        />
                    )}

                    {current_status ===
                        'application_approved_pending_deposit' && (
                        <SecurityDepositCountdownCard
                            statusDetails={status_details}
                            isDepositOverdue={isDepositOverdue}
                            hasQrCode={!!vendor?.qr_code}
                            onOpenQrModal={() => setQrModalOpen(true)}
                            formatDate={formatDate}
                        />
                    )}

                    {/* Digital Raffle Notice if applicable */}
                    {pending_application_details?.has_conflict &&
                        pending_application_details?.scheduled_raffle_at && (
                            <div className="bg-blue-100/90 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/80 dark:bg-blue-400/80" />

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/50 shrink-0">
                                            <Dices className="w-4.5 h-4.5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                                <span>
                                                    Digital Raffle Scheduled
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

                                <div className="bg-slate-50/90 dark:bg-slate-900/70 rounded-xl p-3 sm:p-3.5 border border-blue-200/60 dark:border-blue-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                                    The Market Supervisor will execute the
                                    raffle draw at the scheduled time. Results
                                    will be published immediately after the
                                    draw.
                                </p>
                            </div>
                        )}

                    {/* Metrics & Desktop Quick Actions */}
                    <BillingMetricsGrid
                        rentalApplications={rentalApplications}
                        activeStalls={activeStalls}
                        activeRental={activeRental}
                        billingSummary={billing_summary}
                        currentStatus={current_status}
                        isApproved={isApproved}
                    />

                    {/* RECENT ACTIVITY - FULL WIDTH */}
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
                        statusDetails={status_details}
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

            {/* Payment Received Notification Modal */}
            <Suspense fallback={null}>
                <PaymentReceivedCelebrationModal
                    vendorId={auth.user.vendor?.vendor_id}
                    billingSummary={billing_summary}
                />
            </Suspense>

            {/* Application Unselected Modal */}
            {(current_status === 'cancelled' ||
                current_status === 'rejected' ||
                status_details?.application_status === 'rejected' ||
                pending_application_details?.application_status ===
                    'rejected') && (
                <Suspense fallback={null}>
                    <ApplicationUnselectedModal
                        vendor={auth.user.vendor}
                        statusDetails={
                            status_details || pending_application_details
                        }
                        onDismissAndApply={() =>
                            handleDismissCancelledApplication(
                                (status_details || pending_application_details)
                                    ?.application_id,
                            )
                        }
                        isDismissing={isDismissing}
                    />
                </Suspense>
            )}
        </>
    );
}

VendorDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorDashboard;
