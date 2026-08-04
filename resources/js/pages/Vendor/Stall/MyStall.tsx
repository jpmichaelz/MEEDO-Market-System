import { Deferred, Head, usePage } from '@inertiajs/react';
import { Calendar, Download, Hash, PhilippinePeso, Store } from 'lucide-react';
import { useCallback, useState } from 'react';

import { DetailRow } from '@/components/DetailRow';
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

    return (
        <>
            <Head title="My Stall" />

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px]">
                    <Deferred data="stalls" fallback={<VendorTableSkeleton />}>
                        <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                            <div className="p-3 sm:p-4 lg:p-5 space-y-4">
                                <div className="border-b border-slate-100 dark:border-white/5 pb-3">
                                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                                        My Stall Details
                                    </h1>
                                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                                        Overview of your stall assignments,
                                        rental details, and contract info
                                    </p>
                                </div>

                                {stalls && stalls.length > 0 ? (
                                    <div className="space-y-4">
                                        {stalls.map((stall) => (
                                            <div
                                                key={stall.stall_id}
                                                className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 p-4 sm:p-5 space-y-4 transition-colors"
                                            >
                                                {/* Header */}
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/60 dark:border-white/10 pb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                                            <Store size={20} />
                                                        </div>
                                                        <div>
                                                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                                                Stall{' '}
                                                                {
                                                                    stall.stall_number
                                                                }
                                                            </h2>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                                {
                                                                    stall.establishment
                                                                }{' '}
                                                                {stall.location
                                                                    ? `• ${stall.location}`
                                                                    : ''}
                                                            </p>
                                                        </div>
                                                    </div>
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

                                                {/* Details Grid */}
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
                                                    <DetailRow
                                                        icon={
                                                            <PhilippinePeso
                                                                size={15}
                                                                className="text-slate-400"
                                                            />
                                                        }
                                                        label="Monthly Rent"
                                                        value={formatRentalRate(
                                                            stall.rental_rate,
                                                        )}
                                                    />
                                                    <DetailRow
                                                        icon={
                                                            <Calendar
                                                                size={15}
                                                                className="text-slate-400"
                                                            />
                                                        }
                                                        label="Lease Start"
                                                        value={
                                                            stall.start_date ||
                                                            'N/A'
                                                        }
                                                    />
                                                    <DetailRow
                                                        icon={
                                                            <Calendar
                                                                size={15}
                                                                className="text-slate-400"
                                                            />
                                                        }
                                                        label="Lease End"
                                                        value={
                                                            stall.end_date ||
                                                            'N/A'
                                                        }
                                                    />
                                                    <DetailRow
                                                        icon={
                                                            <Hash
                                                                size={15}
                                                                className="text-slate-400"
                                                            />
                                                        }
                                                        label="Stall ID"
                                                        value={
                                                            stall.stall_id
                                                                ? `#${stall.stall_id}`
                                                                : 'N/A'
                                                        }
                                                    />
                                                </div>

                                                {/* Contract Code / Actions */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/60 dark:border-white/10">
                                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                        <Hash
                                                            size={14}
                                                            className="text-slate-400"
                                                        />
                                                        <span>
                                                            Contract ID:
                                                        </span>
                                                        <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                                                            {stall.rental_id
                                                                ? `#RENT-${stall.rental_id}`
                                                                : 'N/A'}
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {stall.termination_request_status ===
                                                        'pending' ? (
                                                            <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                                                                Termination
                                                                Pending Approval
                                                            </span>
                                                        ) : (
                                                            stall.rental_id && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="text-xs text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/30"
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
                                                                    Request
                                                                    Contract
                                                                    Termination
                                                                </Button>
                                                            )
                                                        )}

                                                        {qr_code &&
                                                            stall.stall_id && (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="text-xs text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50 hover:bg-blue-50 dark:hover:bg-blue-950/30 gap-1.5"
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
                                                                        size={
                                                                            14
                                                                        }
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
                                    <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-8 text-sm text-slate-500 dark:text-slate-300 text-center">
                                        <Store
                                            size={28}
                                            className="mx-auto mb-2 text-slate-400"
                                        />
                                        No stall details found yet. Once your
                                        rental application is approved and a
                                        stall is assigned, it will appear here.
                                    </div>
                                )}
                            </div>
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
