import { Head, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Archive,
    CheckCircle2,
    FileText,
    FileX2,
    Printer,
    ShieldAlert,
    Store,
    X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

import { ActiveContractsTable } from './ActiveContractsTable';
import {
    TerminateContractDialog,
    type ActiveStallRentalItem,
} from './Dialogs/TerminateContractDialog';
import {
    TerminationRequestReviewDialog,
    type PendingTerminationRequestItem,
} from './Dialogs/TerminationRequestReviewDialog';

import { PendingRequestsTable } from './PendingRequestsTable';
import { TerminatedArchiveTable } from './TerminatedArchiveTable';
import {
    TerminationNoticePrint,
    type TerminationNoticeData,
} from './TerminationNoticePrint';
import { TerminationSummaryCards } from './TerminationSummaryCards';
import type {
    ActiveRentalItem,
    PendingTerminationRequest,
    TerminatedRentalItem,
    TerminationMetrics,
} from './types';

const breadcrumbs = [
    {
        title: 'Contract Terminations',
        href: '/market-supervisor/contract-terminations',
    },
];

interface ContractTerminationsProps {
    pendingRequests: PendingTerminationRequest[];
    activeRentals: ActiveRentalItem[];
    terminatedRentals: TerminatedRentalItem[];
    metrics: TerminationMetrics;
}

function ContractTerminations({
    pendingRequests = [],
    activeRentals = [],
    terminatedRentals = [],
    metrics = { pending_count: 0, active_count: 0, terminated_count: 0 },
}: ContractTerminationsProps) {
    const page = usePage();
    const urlParams = new URLSearchParams(page.url.split('?')[1] || '');
    const initialTab = (urlParams.get('tab') as 'pending' | 'active' | 'terminated') || 'pending';
    const reviewRentalId = urlParams.get('reviewRentalId');

    const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'terminated'>(initialTab);

    // Dialog state for review
    const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
    const [selectedReviewRequest, setSelectedReviewRequest] = useState<PendingTerminationRequestItem | null>(null);

    // Dialog state for supervisor force-terminate
    const [terminateDialogOpen, setTerminateDialogOpen] = useState(false);
    const [selectedActiveRental, setSelectedActiveRental] = useState<ActiveRentalItem | null>(null);

    // Dialog state for print notice
    const [printModalOpen, setPrintModalOpen] = useState(false);
    const [selectedPrintNotice, setSelectedPrintNotice] = useState<TerminationNoticeData | null>(null);

    // Open review dialog from pending requests table
    const handleOpenReview = (req: PendingTerminationRequest) => {
        setSelectedReviewRequest({
            rental_id: req.rental_id,
            stall_id: req.stall_id,
            stall_number: req.stall_number,
            vendor_name: req.vendor_name,
            vendor_id: req.vendor_id,
            requested_at: req.requested_at,
            reason: req.reason,
            notes: req.notes,
            outstanding_balance: req.outstanding_balance,
        });
        setReviewDialogOpen(true);
    };

    // Auto-open review dialog when navigating from dashboard with reviewRentalId
    useEffect(() => {
        if (reviewRentalId) {
            const matched = pendingRequests.find(
                (req) => String(req.rental_id) === String(reviewRentalId),
            );
            if (matched) {
                setActiveTab('pending');
                handleOpenReview(matched);
            }
            if (typeof window !== 'undefined') {
                window.history.replaceState({}, '', window.location.pathname);
            }
        }
    }, [reviewRentalId, pendingRequests]);

    // Open force-terminate dialog from active rentals table
    const handleOpenTerminate = (rental: ActiveRentalItem) => {
        setSelectedActiveRental(rental);
        setTerminateDialogOpen(true);
    };

    // Open print notice dialog from archive table
    const handleOpenPrintNotice = (rental: TerminatedRentalItem) => {
        setSelectedPrintNotice({
            rental_id: rental.rental_id,
            stall_number: rental.stall_number,
            establishment_name: rental.establishment_name,
            section_name: rental.section_name,
            vendor_name: rental.vendor_name,
            vendor_contact: rental.vendor_contact,
            vendor_email: rental.vendor_email,
            monthly_rent: rental.monthly_rent,
            start_date: rental.start_date,
            terminated_at: rental.terminated_at,
            termination_reason: rental.termination_reason,
            termination_notes: rental.termination_notes,
            terminated_by_name: rental.terminated_by_name,
            balance_override: rental.balance_override,
            balance_override_notes: rental.balance_override_notes,
        });
        setPrintModalOpen(true);
    };

    // Transform selected active rental to ActiveStallRentalItem format
    const stallsForDialog: ActiveStallRentalItem[] = useMemo(() => {
        if (!selectedActiveRental) return [];
        return [
            {
                rental_id: selectedActiveRental.rental_id,
                stall_id: selectedActiveRental.stall_id,
                stall_number: selectedActiveRental.stall_number,
                establishment_name: selectedActiveRental.establishment_name,
                section_name: selectedActiveRental.section_name,
                monthly_rent: selectedActiveRental.monthly_rent,
                outstanding_balance: selectedActiveRental.outstanding_balance,
                has_balance: selectedActiveRental.has_balance,
                start_date: selectedActiveRental.start_date,
                end_date: selectedActiveRental.end_date,
            },
        ];
    }, [selectedActiveRental]);

    return (
        <>
            <Head title="Contract Terminations" />

            <div className="w-full bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-24 sm:pb-28 md:pb-3 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Top Container: Header & KPI Metrics */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300">
                        {/* Header Bar */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3.5 sm:px-4 py-2.5 sm:py-3">
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                                            <FileX2 className="h-4 w-4" />
                                        </div>
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                            Contract Terminations
                                        </h1>

                                        {metrics.pending_count > 0 && (
                                            <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
                                                {metrics.pending_count} Pending Action
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                                        Review vendor-initiated stall closure requests or perform supervisor-authorized contract terminations.
                                    </p>
                                </div>

                                {/* Tab Navigation */}
                                <div role="tablist" aria-label="Contract Terminations View Filter" className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={activeTab === 'pending'}
                                        onClick={() => setActiveTab('pending')}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            activeTab === 'pending'
                                                ? 'bg-slate-50 dark:bg-[#161B26] text-amber-700 dark:text-amber-300 shadow-xs'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <ShieldAlert className="h-3.5 w-3.5" />
                                        <span>Pending</span>
                                        {metrics.pending_count > 0 && (
                                            <span className="h-4 min-w-4 px-1 rounded-full bg-amber-600 text-white text-[10px] flex items-center justify-center font-bold ml-0.5">
                                                {metrics.pending_count}
                                            </span>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={activeTab === 'active'}
                                        onClick={() => setActiveTab('active')}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            activeTab === 'active'
                                                ? 'bg-slate-50 dark:bg-[#161B26] text-blue-700 dark:text-blue-300 shadow-xs'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <Store className="h-3.5 w-3.5" />
                                        <span>Active Leases</span>
                                        <span className="text-[11px] text-slate-400">({metrics.active_count})</span>
                                    </button>

                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={activeTab === 'terminated'}
                                        onClick={() => setActiveTab('terminated')}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                            activeTab === 'terminated'
                                                ? 'bg-slate-50 dark:bg-[#161B26] text-slate-900 dark:text-slate-100 shadow-xs'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <Archive className="h-3.5 w-3.5" />
                                        <span>Archive</span>
                                        <span className="text-[11px] text-slate-400">({metrics.terminated_count})</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Summary Action KPI Cards */}
                        <TerminationSummaryCards
                            metrics={metrics}
                            activeTab={activeTab}
                            onSelectTab={setActiveTab}
                        />
                    </div>

                    {/* Main Content Workspace Container */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] p-3 sm:p-4 md:p-5 shadow-md sm:shadow-lg dark:shadow-2xl transition-all duration-300">
                        {activeTab === 'pending' && (
                            <PendingRequestsTable
                                requests={pendingRequests}
                                onReview={handleOpenReview}
                            />
                        )}

                        {activeTab === 'active' && (
                            <ActiveContractsTable
                                rentals={activeRentals}
                                onTerminate={handleOpenTerminate}
                            />
                        )}

                        {activeTab === 'terminated' && (
                            <TerminatedArchiveTable
                                rentals={terminatedRentals}
                                onPrintNotice={handleOpenPrintNotice}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Dialogs */}
            <TerminationRequestReviewDialog
                isOpen={reviewDialogOpen}
                onClose={() => setReviewDialogOpen(false)}
                requestItem={selectedReviewRequest}
            />

            <TerminateContractDialog
                isOpen={terminateDialogOpen}
                onClose={() => setTerminateDialogOpen(false)}
                vendorName={selectedActiveRental?.vendor_name || 'Vendor'}
                stalls={stallsForDialog}
            />

            {/* Printable Notice Dialog */}
            <Dialog open={printModalOpen} onOpenChange={setPrintModalOpen}>
                <DialogContent className="max-w-3xl p-6 bg-slate-100 dark:bg-slate-900 max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="pb-3 border-b border-slate-200 dark:border-slate-800 flex flex-row items-center justify-between">
                        <DialogTitle className="text-sm font-bold flex items-center gap-2">
                            <Printer className="h-4 w-4 text-blue-600" />
                            Official Contract Termination Notice
                        </DialogTitle>
                    </DialogHeader>

                    {selectedPrintNotice && (
                        <div className="py-2">
                            <TerminationNoticePrint data={selectedPrintNotice} />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

ContractTerminations.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default ContractTerminations;
