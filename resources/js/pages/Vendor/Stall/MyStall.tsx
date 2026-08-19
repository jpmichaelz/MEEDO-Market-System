import { Deferred, Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Download,
    FileText,
    Hash,
    MapPin,
    PhilippinePeso,
    Plus,
    Store,
} from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';

import VendorTableSkeleton from '@/components/skeletons/market-supervisor/VendorTableSkeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { downloadVendorQrCard } from '@/utils/downloadVendorQrCard';
import { RequestTerminationDialog } from './Dialogs/RequestTerminationDialog';
import {
    formatRentalRate,
    getStatusClassName,
    getStatusText,
    useStallsData,
} from './handlers/MyStallHandlers';

const breadcrumbs = [
    {
        title: 'My Stall',
        href: '/vendor/my-stall',
    },
];

function MyStall() {
    const stalls = useStallsData();
    const { qr_code, vendor_name } = usePage().props as {
        qr_code?: string | null;
        vendor_name?: string;
    };
    const [downloadingStallId, setDownloadingStallId] = useState<
        string | number | null
    >(null);

    const [isTerminationDialogOpen, setIsTerminationDialogOpen] =
        useState(false);
    const [selectedRentalIdForTermination, setSelectedRentalIdForTermination] =
        useState<number | null>(null);
    const [
        selectedStallNumberForTermination,
        setSelectedStallNumberForTermination,
    ] = useState<string | null>(null);

    const downloadQrCode = useCallback(
        async (
            stallNumber: string | null | undefined,
            stallId: string | number,
        ) => {
            if (!qr_code) {
                return;
            }

            setDownloadingStallId(stallId);
            try {
                await downloadVendorQrCard({
                    vendorName: vendor_name || 'Vendor',
                    stallNumber: stallNumber || `Stall #${stallId}`,
                    qrCodeUrl: qr_code,
                });
            } catch (error) {
                console.error('Failed to generate vendor QR card:', error);
            } finally {
                setDownloadingStallId(null);
            }
        },
        [qr_code, vendor_name],
    );

    // Summary calculation
    const totalActiveStalls = useMemo(() => {
        return (
            stalls?.filter((s) => s.is_active || s.rental_status === 'active')
                .length || 0
        );
    }, [stalls]);

    const totalMonthlyRent = useMemo(() => {
        return (
            stalls?.reduce((acc, s) => acc + (Number(s.rental_rate) || 0), 0) ||
            0
        );
    }, [stalls]);

    return (
        <>
            <Head title="My Stall Workspace" />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-[#F1F5F9] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200 min-h-screen">
                <div className="mx-auto max-w-[1600px] space-y-3 sm:space-y-4">
                    <Deferred data="stalls" fallback={<VendorTableSkeleton />}>
                        {/* Master Card Wrapper wrapping both Header & Body */}
                        <div className="bg-white/90 dark:bg-[#111622] border border-slate-200/90 dark:border-slate-800 rounded-xl p-3 sm:p-4 shadow-xs space-y-3 sm:space-y-4">
                            {/* Page Header with Rich Blue Gradient Theme */}
                            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-xl p-3 sm:p-4 shadow-xs border border-blue-500/30 relative overflow-hidden">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 relative z-10">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 backdrop-blur-md text-white border border-white/20 shadow-2xs shrink-0">
                                            <Store className="h-4.5 w-4.5" />
                                        </div>
                                        <div>
                                            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                                                My Stall Workspace
                                            </h1>
                                            <p className="text-[11px] sm:text-xs text-blue-100/90 mt-0.5">
                                                Overview of active stall
                                                rentals, lease terms, and
                                                digital vendor QR passes.
                                            </p>
                                        </div>
                                    </div>

                                    {stalls && stalls.length > 0 && (
                                        <div className="flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 rounded-lg text-xs shrink-0 self-start sm:self-auto shadow-2xs text-white">
                                            <span className="font-semibold text-white">
                                                {totalActiveStalls} Active{' '}
                                                {totalActiveStalls === 1
                                                    ? 'Stall'
                                                    : 'Stalls'}
                                            </span>
                                            <span className="text-blue-200/60">
                                                •
                                            </span>
                                            <span className="font-mono font-bold text-amber-300">
                                                ₱
                                                {totalMonthlyRent.toLocaleString()}
                                                /mo
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Main Content Area */}
                            {stalls && stalls.length > 0 ? (
                                <div className="space-y-3">
                                    {stalls.map((stall) => (
                                        <div
                                            key={stall.stall_id}
                                            className="bg-slate-50/80 dark:bg-[#161C2A] border border-slate-200/80 dark:border-slate-800/80 rounded-xl p-3 sm:p-4 space-y-3 shadow-2xs"
                                        >
                                            {/* Card Header Band */}
                                            <div className="bg-white dark:bg-[#111622] p-2.5 sm:p-3 rounded-lg border border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200/70 dark:border-blue-900/50 shrink-0">
                                                        <Store size={18} />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                                                Stall{' '}
                                                                {
                                                                    stall.stall_number
                                                                }
                                                            </h2>
                                                            <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400 font-mono bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-200/60 dark:border-blue-900/40">
                                                                ID #
                                                                {stall.stall_id}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                            <span>
                                                                {stall.establishment ||
                                                                    'Public Market'}
                                                            </span>
                                                            {stall.location && (
                                                                <>
                                                                    <span>
                                                                        •
                                                                    </span>
                                                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                    <span>
                                                                        {
                                                                            stall.location
                                                                        }
                                                                    </span>
                                                                </>
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="self-start sm:self-auto">
                                                    <Badge
                                                        className={getStatusClassName(
                                                            stall.rental_status ||
                                                                stall.status ||
                                                                '',
                                                            Boolean(
                                                                stall.is_active,
                                                            ),
                                                        )}
                                                    >
                                                        {getStatusText(
                                                            stall.rental_status ||
                                                                stall.status ||
                                                                '',
                                                            Boolean(
                                                                stall.is_active,
                                                            ),
                                                        )}
                                                    </Badge>
                                                </div>
                                            </div>

                                            {/* Details Metric Grid with Soft Palette Background Tints */}
                                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
                                                {/* Monthly Rent - Emerald Tint */}
                                                <div className="p-2.5 sm:p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40">
                                                    <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold mb-0.5">
                                                        <PhilippinePeso
                                                            size={13}
                                                            className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                        />
                                                        <span>
                                                            Monthly Rent
                                                        </span>
                                                    </div>
                                                    <div className="font-bold text-slate-900 dark:text-white font-mono text-xs sm:text-sm">
                                                        {formatRentalRate(
                                                            stall.rental_rate,
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Lease Start - Blue Tint */}
                                                <div className="p-2.5 sm:p-3 rounded-lg bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-900/40">
                                                    <div className="flex items-center gap-1.5 text-blue-800 dark:text-blue-300 text-[11px] font-semibold mb-0.5">
                                                        <Calendar
                                                            size={13}
                                                            className="text-blue-600 dark:text-blue-400 shrink-0"
                                                        />
                                                        <span>Lease Start</span>
                                                    </div>
                                                    <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                                                        {stall.start_date ||
                                                            'N/A'}
                                                    </div>
                                                </div>

                                                {/* Lease End - Indigo Tint */}
                                                <div className="p-2.5 sm:p-3 rounded-lg bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200/70 dark:border-indigo-900/40">
                                                    <div className="flex items-center gap-1.5 text-indigo-800 dark:text-indigo-300 text-[11px] font-semibold mb-0.5">
                                                        <Calendar
                                                            size={13}
                                                            className="text-indigo-600 dark:text-indigo-400 shrink-0"
                                                        />
                                                        <span>Lease End</span>
                                                    </div>
                                                    <div className="font-bold text-slate-900 dark:text-slate-100 text-xs">
                                                        {stall.end_date ||
                                                            'N/A'}
                                                    </div>
                                                </div>

                                                {/* Contract Ref - Amber Tint */}
                                                <div className="p-2.5 sm:p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40">
                                                    <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-[11px] font-semibold mb-0.5">
                                                        <Hash
                                                            size={13}
                                                            className="text-amber-600 dark:text-amber-400 shrink-0"
                                                        />
                                                        <span>
                                                            Contract Ref
                                                        </span>
                                                    </div>
                                                    <div className="font-bold text-slate-900 dark:text-white font-mono text-xs">
                                                        {stall.rental_id
                                                            ? `#RENT-${stall.rental_id}`
                                                            : 'N/A'}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Toolbar */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
                                                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-md border border-slate-200/70 dark:border-slate-700/60 w-fit">
                                                    <Hash
                                                        size={12}
                                                        className="text-slate-500 shrink-0"
                                                    />
                                                    <span>Agreement Ref:</span>
                                                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                                                        MEEDO-STALL-
                                                        {stall.stall_number}
                                                    </span>
                                                </div>

                                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                                                    {stall.termination_request_status ===
                                                    'pending' ? (
                                                        <span className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                                                            <Clock className="w-3.5 h-3.5 mr-1" />
                                                            Termination Pending
                                                        </span>
                                                    ) : (
                                                        stall.rental_id && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-full sm:w-auto text-xs text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-600 dark:hover:bg-red-950/30 cursor-pointer min-h-[36px] sm:min-h-0 justify-center rounded-lg font-medium"
                                                                onClick={() => {
                                                                    setSelectedRentalIdForTermination(
                                                                        stall.rental_id!,
                                                                    );
                                                                    setSelectedStallNumberForTermination(
                                                                        stall.stall_number ||
                                                                            null,
                                                                    );
                                                                    setIsTerminationDialogOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                            >
                                                                Request Contract
                                                                Termination
                                                            </Button>
                                                        )
                                                    )}

                                                    {qr_code &&
                                                        stall.stall_id && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="w-full sm:w-auto text-xs bg-blue-600 hover:bg-blue-700 text-white gap-1.5 cursor-pointer min-h-[36px] sm:min-h-0 justify-center font-semibold rounded-lg shadow-xs"
                                                                disabled={
                                                                    downloadingStallId ===
                                                                    stall.stall_id
                                                                }
                                                                onClick={() =>
                                                                    downloadQrCode(
                                                                        stall.stall_number,
                                                                        stall.stall_id!,
                                                                    )
                                                                }
                                                            >
                                                                <Download
                                                                    size={14}
                                                                />
                                                                {downloadingStallId ===
                                                                stall.stall_id
                                                                    ? 'Preparing card…'
                                                                    : 'Download QR Card'}
                                                            </Button>
                                                        )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                /* Clean Tinted Empty State */
                                <div className="bg-slate-50/80 dark:bg-[#161C2A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-10 text-center shadow-2xs">
                                    <div className="max-w-md mx-auto flex flex-col items-center">
                                        <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 flex items-center justify-center mb-3.5 shrink-0">
                                            <Store className="h-6 w-6" />
                                        </div>

                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                                            No Active Stall Assigned Yet
                                        </h3>
                                        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                            You don't have an active stall
                                            rental contract at the moment.
                                            Browse available stalls or submit a
                                            rental application to get started.
                                        </p>

                                        <div className="mt-5 w-full sm:w-auto">
                                            <Link
                                                href="/vendor/rental-application"
                                                className="w-full sm:w-auto block"
                                            >
                                                <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-lg gap-2 cursor-pointer shadow-xs min-h-[42px] justify-center">
                                                    <Plus className="w-4 h-4 shrink-0" />
                                                    <span>
                                                        Apply for Stall Rental
                                                    </span>
                                                    <ArrowRight className="w-4 h-4 shrink-0" />
                                                </Button>
                                            </Link>
                                        </div>

                                        <div className="mt-6 sm:mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-left">
                                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                                                <div className="p-1 rounded-md bg-blue-600 text-white mt-0.5 shrink-0">
                                                    <FileText className="w-3.5 h-3.5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                                                        1. Application Form
                                                    </h4>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                        Fill personal & business
                                                        details
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                                                <div className="p-1 rounded-md bg-blue-600 text-white mt-0.5 shrink-0">
                                                    <Store className="w-3.5 h-3.5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                                                        2. Stall Selection
                                                    </h4>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                        Select an available
                                                        market stall
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
                                                <div className="p-1 rounded-md bg-emerald-600 text-white mt-0.5 shrink-0">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                                                        3. Review & Submit
                                                    </h4>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                        Verify details & await
                                                        approval
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Deferred>
                </div>
            </div>

            <RequestTerminationDialog
                isOpen={isTerminationDialogOpen}
                onClose={() => setIsTerminationDialogOpen(false)}
                rentalId={selectedRentalIdForTermination}
                stallNumber={selectedStallNumberForTermination}
            />
        </>
    );
}

MyStall.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default MyStall;
