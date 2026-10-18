import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle,
    Clock,
    Mail,
    Phone,
    Store,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    avatarRatingStyles,
    normalizePaymentStatus,
    ratingConfig,
} from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { ActiveStall, VendorPaymentRow } from './payment_types';
import VendorStallsTable from './VendorStallsTable';

interface PageProps {
    vendor: VendorPaymentRow;
    active_stalls: ActiveStall[];
    [key: string]: unknown;
}

function VendorStallsPage() {
    const { vendor, active_stalls = [] } = usePage<PageProps>().props;
    const [stallSearch, setStallSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const vendorFullName = useMemo(() => {
        return (
            `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim() ||
            'Vendor'
        );
    }, [vendor]);

    const handleSelectStall = (stall: ActiveStall) => {
        router.visit(
            `/market-supervisor/manage-payments/rental/${stall.rental_id}`,
        );
    };

    const statusOptions = [
        {
            value: 'completed',
            label: 'Full Paid',
            icon: <CheckCircle className="w-4 h-4" />,
            color: 'green' as const,
        },
        {
            value: 'partial',
            label: 'Partial Pay',
            icon: <Clock className="w-4 h-4" />,
            color: 'yellow' as const,
        },
        {
            value: 'overdue',
            label: 'Overdue',
            icon: <XCircle className="w-4 h-4" />,
            color: 'red' as const,
        },
        {
            value: 'pending',
            label: 'Pending',
            icon: <AlertCircle className="w-4 h-4" />,
            color: 'yellow' as const,
        },
    ];

    const filteredStalls = useMemo(() => {
        return (active_stalls || []).filter((stall) => {
            const matchesSearch =
                !stallSearch ||
                stall.stall.stall_number
                    .toLowerCase()
                    .includes(stallSearch.toLowerCase()) ||
                (stall.stall.establishment?.name
                    ? stall.stall.establishment.name
                          .toLowerCase()
                          .includes(stallSearch.toLowerCase())
                    : false) ||
                (stall.stall.section?.section_name
                    ?.toLowerCase()
                    .includes(stallSearch.toLowerCase()) ??
                    false);

            const normalizedStallStatus = normalizePaymentStatus(
                stall.payment_status,
            );
            const matchesStatus =
                !statusFilter || normalizedStallStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [active_stalls, stallSearch, statusFilter]);

    const payerRatingBadge = useMemo(() => {
        const rating = vendor.payer_rating || 'neutral';
        const config = ratingConfig[rating] || ratingConfig.neutral;
        return (
            <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${config.bg} ${config.text} shadow-2xs`}
            >
                <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
                <span>{config.label}</span>
            </span>
        );
    }, [vendor.payer_rating]);

    const avatarClass =
        avatarRatingStyles[vendor.payer_rating || 'neutral'] ??
        'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';

    return (
        <>
            <Head title={`Active Stalls - ${vendorFullName}`} />
            <div className="p-2 sm:p-3 md:p-4 pb-12 sm:pb-16 md:pb-20 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px] space-y-3 pb-6 sm:pb-8">
                    {/* Back nav */}
                    <div className="flex items-center justify-between gap-2">
                        <Link
                            href="/market-supervisor/manage-payments"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all shadow-sm hover:shadow cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>Back to All Vendors</span>
                        </Link>
                    </div>

                    {/* Vendor Profile Header — compact with gradient stripe */}
                    <div className="rounded-xl overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-md dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
                        {/* Gradient top bar */}
                        <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />

                        <div className="bg-white dark:bg-[#161B26] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <Avatar className="h-10 w-10 border-2 border-blue-200 dark:border-blue-800 shrink-0 shadow-sm">
                                    <AvatarFallback
                                        className={`${avatarClass} text-sm font-bold`}
                                    >
                                        {(vendor.first_name || 'V')[0]}
                                        {(vendor.last_name || 'N')[0]}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                                        <h1 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate">
                                            {vendorFullName}
                                        </h1>
                                        {payerRatingBadge}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                        {vendor.email && (
                                            <span className="inline-flex items-center gap-1">
                                                <Mail className="w-3 h-3 text-slate-400" />
                                                {vendor.email}
                                            </span>
                                        )}
                                        {vendor.contact_number && (
                                            <span className="inline-flex items-center gap-1">
                                                <Phone className="w-3 h-3 text-slate-400" />
                                                {vendor.contact_number}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 rounded-lg text-[11px] font-bold shadow-xs">
                                    <Store className="w-3 h-3" />
                                    {active_stalls.length} Active Stall
                                    {active_stalls.length === 1 ? '' : 's'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Active Stalls Container */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#161B26] shadow-md dark:shadow-[0_4px_24px_rgba(0,0,0,0.45)] overflow-hidden">
                        {/* Section header bar */}
                        <div className="flex items-center gap-2.5 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 border-b border-blue-700/30">
                            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/15 backdrop-blur-sm border border-white/20 shrink-0">
                                <Store className="w-3.5 h-3.5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xs font-bold text-white leading-tight">
                                    Select Stall to View Payment Ledger
                                </h2>
                                <p className="text-[10px] text-blue-200 leading-tight">
                                    Click any stall card below to open its billing history
                                </p>
                            </div>
                        </div>

                        <div className="p-3 sm:p-4">
                            <VendorStallsTable
                                active_stalls={active_stalls}
                                filteredStalls={filteredStalls}
                                stallSearch={stallSearch}
                                setStallSearch={setStallSearch}
                                statusFilter={statusFilter}
                                setStatusFilter={setStatusFilter}
                                statusOptions={statusOptions}
                                onSelectStall={handleSelectStall}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

const breadcrumbs = [
    { title: 'Manage Payments', href: '/market-supervisor/manage-payments' },
    { title: 'Vendor Stalls', href: '#' },
];

VendorStallsPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorStallsPage;
