import { Head, usePage } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

import PaymentQrPassModal from '../components/dashboard/PaymentQrPassModal';

import { ActiveStallCard } from './components/ActiveStallCard';
import { MyStallEmptyState } from './components/MyStallEmptyState';
import { MyStallHeader } from './components/MyStallHeader';
import { MyStallTabs } from './components/MyStallTabs';
import { TerminatedStallCard } from './components/TerminatedStallCard';
import { DelinquencyWarningModal } from './Dialogs/DelinquencyWarningModal';
import { RequestTerminationDialog } from './Dialogs/RequestTerminationDialog';
import { useStallsData } from './handlers/MyStallHandlers';
import type { StallDetails } from './handlers/type';

const breadcrumbs = [
    {
        title: 'My Stall',
        href: '/vendor/my-stall',
    },
];

function MyStall() {
    const stalls = useStallsData();
    const { qr_code, vendor_name, auth } = usePage().props as {
        qr_code?: string | null;
        vendor_name?: string;
        auth?: {
            user?: {
                first_name?: string;
                last_name?: string;
                name?: string;
            };
        };
    };
    const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [selectedStallForQr, setSelectedStallForQr] =
        useState<StallDetails | null>(null);

    const [isTerminationDialogOpen, setIsTerminationDialogOpen] =
        useState(false);
    const [selectedRentalIdForTermination, setSelectedRentalIdForTermination] =
        useState<number | null>(null);
    const [
        selectedStallNumberForTermination,
        setSelectedStallNumberForTermination,
    ] = useState<string | null>(null);

    // Filter active vs terminated stalls
    const activeStalls = useMemo(() => {
        return (
            stalls?.filter(
                (s) => s.rental_status === 'active' || s.is_active,
            ) || []
        );
    }, [stalls]);

    const terminatedStalls = useMemo(() => {
        return stalls?.filter((s) => s.rental_status === 'terminated') || [];
    }, [stalls]);

    const totalActiveStalls = activeStalls.length;

    // Monthly Rent only calculated for currently active rentals
    const totalMonthlyRent = useMemo(() => {
        return activeStalls.reduce(
            (acc, s) => acc + (Number(s.rental_rate) || 0),
            0,
        );
    }, [activeStalls]);

    // Cumulative Outstanding Balance across active rentals
    const totalOutstandingBalance = useMemo(() => {
        return activeStalls.reduce(
            (acc, s) => acc + (Number(s.outstanding_balance) || 0),
            0,
        );
    }, [activeStalls]);

    const criticalStall = useMemo(() => {
        return (
            activeStalls.find((s) => (s.overdue_bills_count ?? 0) >= 3) ||
            activeStalls.find((s) => (s.overdue_bills_count ?? 0) > 0) ||
            null
        );
    }, [activeStalls]);

    const isKickOverall = activeStalls.some(
        (s) => (s.overdue_bills_count ?? 0) >= 3,
    );

    const [isWarningModalOpen, setIsWarningModalOpen] = useState(() => {
        return Boolean(criticalStall);
    });
    const [selectedStallForWarning, setSelectedStallForWarning] =
        useState<StallDetails | null>(criticalStall);

    const handleOpenQrModal = (stall: StallDetails) => {
        setSelectedStallForQr(stall);
        setIsQrModalOpen(true);
    };

    const handleOpenTerminationDialog = (
        rentalId: number,
        stallNumber: string | null,
    ) => {
        setSelectedRentalIdForTermination(rentalId);
        setSelectedStallNumberForTermination(stallNumber);
        setIsTerminationDialogOpen(true);
    };

    const handleViewWarningNotice = (stall: StallDetails) => {
        setSelectedStallForWarning(stall);
        setIsWarningModalOpen(true);
    };

    return (
        <>
            <Head title="My Rented Stalls" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-4 sm:space-y-6">
                    {/* Containerized Header & Summary Metrics */}
                    <MyStallHeader
                        totalActiveStalls={totalActiveStalls}
                        totalMonthlyRent={totalMonthlyRent}
                        totalOutstandingBalance={totalOutstandingBalance}
                        isKickOverall={isKickOverall}
                    />

                    {/* Containerized Stalls Section (2-Column Grid) */}
                    <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-3.5 sm:p-5 space-y-4 transition-colors duration-300">
                        {/* Section Header with Tabs */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
                            <MyStallTabs
                                activeTab={activeTab}
                                onTabChange={setActiveTab}
                                totalActiveStalls={totalActiveStalls}
                                totalTerminatedStalls={terminatedStalls.length}
                            />
                        </div>

                        {/* 2-Column Content Area */}
                        {activeTab === 'active' ? (
                            activeStalls.length > 0 ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {activeStalls.map((stall) => (
                                        <ActiveStallCard
                                            key={stall.stall_id}
                                            stall={stall}
                                            hasQrCode={Boolean(qr_code)}
                                            onOpenQrModal={handleOpenQrModal}
                                            onOpenTerminationDialog={
                                                handleOpenTerminationDialog
                                            }
                                            onViewWarningNotice={
                                                handleViewWarningNotice
                                            }
                                        />
                                    ))}
                                </div>
                            ) : (
                                <MyStallEmptyState />
                            )
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {terminatedStalls.map((stall) => (
                                    <TerminatedStallCard
                                        key={stall.rental_id || stall.stall_id}
                                        stall={stall}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Contract Termination Dialog */}
            <RequestTerminationDialog
                isOpen={isTerminationDialogOpen}
                onClose={() => setIsTerminationDialogOpen(false)}
                rentalId={selectedRentalIdForTermination}
                stallNumber={selectedStallNumberForTermination}
                establishmentName={
                    activeStalls.find(
                        (s) => s.rental_id === selectedRentalIdForTermination,
                    )?.establishment
                }
                monthlyRent={
                    activeStalls.find(
                        (s) => s.rental_id === selectedRentalIdForTermination,
                    )?.rental_rate
                }
            />

            {/* QR Pass Template Modal */}
            <PaymentQrPassModal
                open={isQrModalOpen}
                onOpenChange={setIsQrModalOpen}
                qrCodeUrl={selectedStallForQr?.qr_code || qr_code}
                vendor={{
                    first_name:
                        vendor_name?.split(' ')[0] ||
                        auth?.user?.first_name ||
                        'Vendor',
                    last_name:
                        vendor_name?.split(' ').slice(1).join(' ') ||
                        auth?.user?.last_name ||
                        '',
                }}
                statusDetails={{
                    stall_number: selectedStallForQr?.stall_number
                        ? String(selectedStallForQr.stall_number)
                        : undefined,
                    establishment_name: selectedStallForQr?.establishment,
                    section_name: selectedStallForQr?.location,
                    rental_status: selectedStallForQr?.rental_status,
                }}
                userFirstName={
                    vendor_name?.split(' ')[0] ||
                    auth?.user?.first_name ||
                    'Vendor'
                }
            />

            {/* Delinquency / Kick Policy Warning Modal */}
            <DelinquencyWarningModal
                isOpen={isWarningModalOpen}
                onClose={() => setIsWarningModalOpen(false)}
                stall={selectedStallForWarning || criticalStall}
                vendorName={vendor_name}
            />
        </>
    );
}

MyStall.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default MyStall;
