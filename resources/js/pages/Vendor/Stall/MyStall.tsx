import { Head } from '@inertiajs/react';
import {
    Calendar,
    FileText,
    Hash,
    MapPin,
    PhilippinePeso,
    Store,
} from 'lucide-react';

import { DetailRow } from '@/components/DetailRow';
import { Badge } from '@/components/ui/badge';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import {
    formatRentalRate,
    getStatusClassName,
    getStatusText,
    useStallsData,
} from './handlers/MyStallHandlers';
import type { VendorQrCode } from './handlers/type';

interface VendorQrCodeProps {
    qr_code: VendorQrCode['qr_code'];
}

const breadcrumbs = [
    {
        title: 'My Stall',
        href: '/vendor/my-stall',
    },
];

export default function MyStall({ qr_code }: VendorQrCodeProps) {
    const stalls = useStallsData();

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="My Stall" />

            <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-white p-4 md:p-6">
                <div className="max-w-6xl mx-auto space-y-5">
                    <div className="grid grid-cols-1 xl:grid-cols-10 gap-5 items-start">

                        {/* LEFT SIDE - STALLS (70%) */}
                        <div className="xl:col-span-7">
                            <div className="rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                                {/* HEADER */}
                                <div className="border-b border-slate-200 dark:border-white/10 px-5 py-5 bg-blue-600">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center border border-white/20">
                                                <Store size={18} className="text-white" />
                                            </div>

                                            <div>
                                                <h1 className="text-lg font-semibold text-white">
                                                    My Stalls
                                                </h1>
                                                <p className="text-sm text-white/80">
                                                    Your stall assignments and rental information.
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
                                                    className="rounded-xl p-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md transition"
                                                >
                                                    {/* TOP */}
                                                    <div className="flex items-start justify-between mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/20">
                                                                <Store
                                                                    size={16}
                                                                    className="text-blue-600 dark:text-blue-400"
                                                                />
                                                            </div>
                                                            <h3 className="font-semibold text-slate-800 dark:text-white">
                                                                {stall.stall_number ||
                                                                    `Stall #${stall.stall_id}`}
                                                            </h3>
                                                        </div>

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
                                                    </div>

                                                    {/* DETAILS */}
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                                                                    ? stall.rental_status
                                                                        .charAt(0)
                                                                        .toUpperCase() +
                                                                    stall.rental_status.slice(1)
                                                                    : undefined
                                                            }
                                                            icon={<FileText size={14} />}
                                                            size="lg"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-8 text-sm text-slate-500 dark:text-slate-300 text-center">
                                            <Store size={28} className="mx-auto mb-2 text-slate-400" />
                                            No stall details found yet. Once your rental application
                                            is approved and a stall is assigned, it will appear here.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* RIGHT SIDE - QR CODE (30%) */}
                        <div className="xl:col-span-3">
                            <div className="rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden sticky top-5">
                                {/* HEADER */}
                                <div className="border-b border-slate-200 dark:border-white/10 px-5 py-4 bg-blue-600">
                                    <h2 className="text-sm font-semibold text-white">
                                        Vendor QR Code
                                    </h2>

                                    <p className="text-xs text-white/80 mt-1">
                                        Use this QR for verification and scanning
                                    </p>
                                </div>

                                {/* QR CONTENT */}
                                <div className="p-5 flex flex-col items-center justify-center">
                                    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                                        {qr_code ? (
                                            <img
                                                src={qr_code}
                                                alt="Vendor QR Code"
                                                className="w-52 h-52 object-contain"
                                            />
                                        ) : (
                                            <div className="w-52 h-52 flex items-center justify-center text-center">
                                                <p className="text-xs text-slate-400">
                                                    No QR code available yet.
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 text-center">
                                        <h3 className="text-sm font-semibold text-slate-800 dark:text-white">
                                            Vendor QR
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                            Present this QR during verification or inspections.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
