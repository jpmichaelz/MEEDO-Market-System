import { Head, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    Calendar,
    Download,
    FileText,
    Hash,
    MapPin,
    PhilippinePeso,
    Send,
    Store,
    XCircle,
} from 'lucide-react';
import { useCallback, useState } from 'react';

import { DetailRow } from '@/components/DetailRow';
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

export default function MyStall() {
    const stalls = useStallsData();
    const { qr_code, vendor_name } = usePage().props as {
        qr_code?: string | null;
        vendor_name?: string;
    };
    const [downloadingStallId, setDownloadingStallId] = useState<
        string | number | null
    >(null);

    const [isTerminationDialogOpen, setIsTerminationDialogOpen] = useState(false);
    const [selectedRentalIdForTermination, setSelectedRentalIdForTermination] = useState<number | null>(null);
    const [selectedStallNumberForTermination, setSelectedStallNumberForTermination] = useState<string | null>(null);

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
                    qrCodeUrl: qr_code,
                    vendorName: vendor_name || '',
                    stallNumber,
                });
            } catch {
                // Fallback: download the raw QR if card rendering fails
                const link = document.createElement('a');
                link.href = qr_code;
                link.download = 'vendor-qr-code.svg';
                link.rel = 'noopener noreferrer';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            } finally {
                setDownloadingStallId(null);
            }
        },
        [qr_code, vendor_name],
    );

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="My Stall" />

            <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-white p-4 md:p-6">
                <div className="max-w-6xl mx-auto space-y-5">
                    <div className="rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                        {/* HEADER */}
                        <div className="border-b border-slate-200 dark:border-white/10 px-5 py-5 bg-blue-600">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
                                        <Store
                                            size={18}
                                            className="text-white"
                                        />
                                    </div>

                                    <div>
                                        <h1 className="text-lg font-semibold text-white">
                                            My Stalls
                                        </h1>
                                        <p className="text-sm text-white/80">
                                            Your stall assignments and rental
                                            information.
                                        </p>
                                    </div>
                                </div>

                                <Badge
                                    variant="outline"
                                    className="h-7 px-3 rounded-full text-[11px] font-medium bg-white/10 text-white border border-white/20"
                                >
                                    {stalls.length}{' '}
                                    {stalls.length === 1 ? 'Stall' : 'Stalls'}
                                </Badge>
                            </div>
                        </div>

                        {/* CONTENT */}
                        <div className="p-4">
                            {stalls.length > 0 ? (
                                <div className="space-y-4">
                                    {stalls.map((stall) => (
                                        <div
                                            key={stall.stall_id}
                                            className={`rounded-xl p-4 border shadow-sm transition ${
                                                stall.rental_status === 'terminated'
                                                    ? 'bg-slate-100 dark:bg-slate-900/50 border-slate-300 dark:border-slate-800 opacity-90'
                                                    : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 hover:shadow-md'
                                            }`}
                                        >
                                            {/* TOP */}
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`p-2 rounded-md ${stall.rental_status === 'terminated' ? 'bg-slate-200 dark:bg-slate-800' : 'bg-blue-100 dark:bg-blue-900/20'}`}>
                                                        <Store
                                                            size={16}
                                                            className={stall.rental_status === 'terminated' ? 'text-slate-500' : 'text-blue-600 dark:text-blue-400'}
                                                        />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-slate-800 dark:text-white">
                                                            {stall.stall_number ||
                                                                `Stall #${stall.stall_id}`}
                                                        </h3>
                                                        {stall.rental_status === 'terminated' && (
                                                            <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                                                                Terminated on {stall.terminated_at} ({stall.termination_reason?.replace('_', ' ')})
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {stall.rental_status === 'terminated' ? (
                                                        <Badge variant="destructive" className="h-6 px-3 rounded-full text-[10px] font-semibold uppercase">
                                                            Terminated
                                                        </Badge>
                                                    ) : (
                                                        <Badge
                                                            variant="outline"
                                                            className={`h-6 px-3 rounded-full text-[10px] font-medium uppercase ${getStatusClassName(
                                                                stall.status || '',
                                                                stall.is_active || false,
                                                            )}`}
                                                        >
                                                            {getStatusText(
                                                                stall.status || '',
                                                                stall.is_active || false,
                                                            )}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>

                                            {/* STALL CARD CONTENT: TWO COLUMN LAYOUT */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                {/* LEFT COLUMN: STALL DETAILS (2 COLUMNS × 3 ROWS) */}
                                                <div className="md:col-span-2 space-y-4">
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                        <DetailRow
                                                            label="Stall ID"
                                                            value={stall.stall_id?.toString()}
                                                            icon={<Hash size={14} />}
                                                            size="lg"
                                                        />

                                                        <DetailRow
                                                            label="Establishment"
                                                            value={stall.establishment}
                                                            icon={<MapPin size={14} />}
                                                            size="lg"
                                                        />

                                                        <DetailRow
                                                            label="Location"
                                                            value={stall.location}
                                                            icon={<MapPin size={14} />}
                                                            size="lg"
                                                        />

                                                        <DetailRow
                                                            label="Rental Rate"
                                                            value={formatRentalRate(stall.rental_rate)}
                                                            icon={<PhilippinePeso size={14} />}
                                                            size="lg"
                                                        />

                                                        <DetailRow
                                                            label="Rental Period"
                                                            value={
                                                                stall.start_date || stall.end_date
                                                                    ? `${stall.start_date} - ${stall.end_date}`
                                                                    : 'Not specified'
                                                            }
                                                            icon={<Calendar size={14} />}
                                                            size="lg"
                                                        />

                                                        <DetailRow
                                                            label="Rental Status"
                                                            value={
                                                                stall.rental_status
                                                                    ? stall.rental_status.charAt(0).toUpperCase() + stall.rental_status.slice(1)
                                                                    : undefined
                                                            }
                                                            icon={<FileText size={14} />}
                                                            size="lg"
                                                        />
                                                    </div>

                                                    {/* TERMINATION REQUEST ACTION & STATUS BANNER */}
                                                    {stall.rental_status === 'active' && (
                                                        <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                                                            {stall.termination_request_status === 'pending' ? (
                                                                <div className="flex items-center gap-2 text-xs bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800 w-full sm:w-auto">
                                                                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                                                                    <span>Contract Termination Request is <strong>Pending Review</strong> by Market Supervisor.</span>
                                                                </div>
                                                            ) : stall.termination_request_status === 'rejected' ? (
                                                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 w-full bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300 p-2.5 rounded-lg border border-red-200 dark:border-red-900">
                                                                    <div className="flex items-center gap-2 text-xs">
                                                                        <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                                                                        <span>Request Rejected: <em>{stall.termination_request_rejection_reason}</em></span>
                                                                    </div>
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        className="text-xs h-7 border-red-300 text-red-700 hover:bg-red-100 dark:hover:bg-red-900/40"
                                                                        onClick={() => {
                                                                            setSelectedRentalIdForTermination(stall.rental_id || null);
                                                                            setSelectedStallNumberForTermination(stall.stall_number || null);
                                                                            setIsTerminationDialogOpen(true);
                                                                        }}
                                                                    >
                                                                        Re-request Termination
                                                                    </Button>
                                                                </div>
                                                            ) : (
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="text-xs h-8 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 dark:border-red-900 dark:hover:bg-red-950/40 font-medium gap-1.5"
                                                                    onClick={() => {
                                                                        setSelectedRentalIdForTermination(stall.rental_id || null);
                                                                        setSelectedStallNumberForTermination(stall.stall_number || null);
                                                                        setIsTerminationDialogOpen(true);
                                                                    }}
                                                                >
                                                                    <FileText className="h-3.5 w-3.5" />
                                                                    Request End of Contract
                                                                </Button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* RIGHT COLUMN: QR CODE */}
                                                {qr_code && (
                                                    <div className="md:col-span-1">
                                                        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-4 flex flex-col items-center justify-center h-full">
                                                            <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-200 mb-4">
                                                                <img
                                                                    src={
                                                                        qr_code
                                                                    }
                                                                    alt={`QR Code for ${stall.stall_number || `Stall #${stall.stall_id}`}`}
                                                                    className="w-36 h-36 object-contain"
                                                                />
                                                            </div>
                                                            <h4 className="text-sm font-semibold text-slate-800 dark:text-white mb-2 text-center">
                                                                Vendor QR Code
                                                            </h4>
                                                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 text-center">
                                                                Use this QR for
                                                                verification and
                                                                market
                                                                inspections.
                                                            </p>
                                                            <Button
                                                                onClick={() =>
                                                                    downloadQrCode(
                                                                        stall.stall_number,
                                                                        stall.stall_id!,
                                                                    )
                                                                }
                                                                disabled={
                                                                    downloadingStallId ===
                                                                    stall.stall_id
                                                                }
                                                                className="w-full rounded-xl bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white border-0 gap-2 font-semibold h-9 text-xs"
                                                            >
                                                                <Download
                                                                    size={13}
                                                                />
                                                                {downloadingStallId ===
                                                                stall.stall_id
                                                                    ? 'Preparing card…'
                                                                    : 'Download QR Card'}
                                                            </Button>
                                                        </div>
                                                    </div>
                                                )}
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
                                    No stall details found yet. Once your rental
                                    application is approved and a stall is
                                    assigned, it will appear here.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <RequestTerminationDialog
                isOpen={isTerminationDialogOpen}
                onClose={() => setIsTerminationDialogOpen(false)}
                rentalId={selectedRentalIdForTermination}
                stallNumber={selectedStallNumberForTermination}
            />
        </AppSidebarLayout>
    );
}
