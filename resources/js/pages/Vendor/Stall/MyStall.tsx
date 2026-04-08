import { Head, usePage } from '@inertiajs/react';
import {
    Calendar,
    FileText,
    Hash,
    MapPin,
    PhilippinePeso,
    Store,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

type StallDetails = {
    stall_id?: number | string;
    stall_number?: string;
    establishment?: string;
    location?: string;
    rental_rate?: number | string;
    status?: string;
    rental_status?: string;
    start_date?: string;
    end_date?: string;
    is_active?: boolean;
};

const breadcrumbs = [
    {
        title: 'My Stall',
        href: '/vendor/my-stall',
    },
];

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    return (
        <div className="border border-slate-200 dark:border-white/5 bg-card dark:bg-[#161B26] p-3 rounded-xl">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white leading-snug truncate">
                {value || '—'}
            </div>
        </div>
    );
}

export default function MyStall() {
    const page = usePage();
    const stalls =
        (page.props as unknown as { stalls?: StallDetails[] }).stalls || [];

    const formatRentalRate = (rate: number | string | undefined) => {
        if (rate === undefined || rate === null) return undefined;
        const numericRate = typeof rate === 'number' ? rate : Number(rate);
        return !Number.isNaN(numericRate)
            ? `₱${numericRate.toLocaleString()}`
            : `₱${rate}`;
    };

    const getStatusClassName = (status: string, isActive: boolean) => {
        if (isActive) {
            return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900';
        }
        return status.toLowerCase() === 'available'
            ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900'
            : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900';
    };

    const getStatusText = (status: string, isActive: boolean) => {
        if (isActive) return 'Active';
        return status || 'Unknown';
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="My Stall" />

            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-3 md:p-5 transition-colors duration-300">
                <div className="max-w-6xl mx-auto space-y-4">
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-card dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        <div className="border-b border-slate-200 dark:border-white/5 px-4 py-3 bg-secondary/70 dark:bg-white/5">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center">
                                            <Store
                                                size={18}
                                                className="text-white"
                                            />
                                        </div>
                                        <div>
                                            <h1 className="text-lg font-bold tracking-tight">
                                                My Stalls
                                            </h1>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Your stall assignments and
                                                rental information.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <Badge
                                    variant="outline"
                                    className="h-7 px-3 text-[11px] font-bold uppercase bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900/30 dark:text-slate-400 dark:border-slate-700"
                                >
                                    {stalls.length}{' '}
                                    {stalls.length === 1 ? 'Stall' : 'Stalls'}
                                </Badge>
                            </div>
                        </div>

                        <div className="p-4">
                            {stalls.length > 0 ? (
                                <div className="space-y-4">
                                    {stalls.length > 0 ? (
                                        <div className="space-y-4">
                                            {stalls.map((stall) => (
                                                <div
                                                    key={stall.stall_id}
                                                    className="border border-slate-200 dark:border-white/5 rounded-xl p-4 bg-secondary/50 dark:bg-white/5"
                                                >
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div className="flex items-center gap-2">
                                                            <Store
                                                                size={16}
                                                                className="text-slate-600 dark:text-slate-400"
                                                            />
                                                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                                                {stall.stall_number ||
                                                                    `Stall #${stall.stall_id}`}
                                                            </h3>
                                                        </div>
                                                        <Badge
                                                            variant="outline"
                                                            className={`h-6 px-2 text-[10px] font-bold uppercase ${getStatusClassName(stall.status || '', stall.is_active || false)}`}
                                                        >
                                                            {getStatusText(
                                                                stall.status ||
                                                                    '',
                                                                stall.is_active ||
                                                                    false,
                                                            )}
                                                        </Badge>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                        <DetailRow
                                                            label="Stall ID"
                                                            value={
                                                                stall.stall_id
                                                                    ? `#${stall.stall_id}`
                                                                    : undefined
                                                            }
                                                            icon={
                                                                <Hash
                                                                    size={14}
                                                                />
                                                            }
                                                        />
                                                        <DetailRow
                                                            label="Establishment"
                                                            value={
                                                                stall.establishment
                                                            }
                                                            icon={
                                                                <MapPin
                                                                    size={14}
                                                                />
                                                            }
                                                        />
                                                        <DetailRow
                                                            label="Location"
                                                            value={
                                                                stall.location
                                                            }
                                                            icon={
                                                                <MapPin
                                                                    size={14}
                                                                />
                                                            }
                                                        />
                                                        <DetailRow
                                                            label="Rental Rate"
                                                            value={formatRentalRate(
                                                                stall.rental_rate,
                                                            )}
                                                            icon={
                                                                <PhilippinePeso
                                                                    size={14}
                                                                />
                                                            }
                                                        />
                                                        <DetailRow
                                                            label="Rental Period"
                                                            value={
                                                                stall.start_date ||
                                                                stall.end_date
                                                                    ? `${stall.start_date || '—'} to ${stall.end_date || '—'}`
                                                                    : undefined
                                                            }
                                                            icon={
                                                                <Calendar
                                                                    size={14}
                                                                />
                                                            }
                                                        />
                                                        <DetailRow
                                                            label="Rental Status"
                                                            value={
                                                                stall.rental_status
                                                                    ? stall.rental_status
                                                                          .charAt(
                                                                              0,
                                                                          )
                                                                          .toUpperCase() +
                                                                      stall.rental_status.slice(
                                                                          1,
                                                                      )
                                                                    : undefined
                                                            }
                                                            icon={
                                                                <FileText
                                                                    size={14}
                                                                />
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/10 bg-secondary/60 dark:bg-white/5 px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                                            No stall details found yet. Once
                                            your rental application is approved
                                            and a stall is assigned, it will
                                            appear here.
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-slate-300 dark:border-white/10 bg-secondary/60 dark:bg-white/5 px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                                    No stall details found yet. Once your rental
                                    application is approved and a stall is
                                    assigned, it will appear here.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
