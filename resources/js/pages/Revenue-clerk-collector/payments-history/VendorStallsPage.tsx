import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle,
    Clock,
    Mail,
    Phone,
    Sparkles,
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
import type { ActiveStall, VendorPaymentRow } from './types';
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

    const { totalBalance, yearlyTotal } = useMemo(() => {
        const yearly = active_stalls.reduce(
            (sum, s) => sum + s.monthly_rent * 12,
            0,
        );
        const paid = active_stalls.reduce(
            (sum, s) =>
                sum +
                (s.payments || []).reduce(
                    (ps, p) =>
                        ps + (p.payment_status !== 'voided' ? p.amount : 0),
                    0,
                ),
            0,
        );
        return {
            totalBalance: yearly - paid,
            yearlyTotal: yearly,
        };
    }, [active_stalls]);

    const handleSelectStall = (stall: ActiveStall) => {
        router.visit(`/rcc/payments-history/rental/${stall.rental_id}`);
    };

    const statusOptions = [
        {
            value: 'advance',
            label: 'Paid in Advance',
            icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
            color: 'indigo' as const,
        },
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
            // Stall search filter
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

            // Status filter
            const effectiveStatus =
                stall.is_advance || stall.isAdvance
                    ? 'advance'
                    : stall.payment_status;
            const normalizedStallStatus = normalizePaymentStatus(effectiveStatus);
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.bg} ${config.text} shadow-2xs`}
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
            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Top Navigation Bar */}
                    <div className="flex items-center justify-between gap-2">
                        <Link
                            href="/rcc/payments-history"
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all shadow-2xs hover:shadow-xs"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>Back to All Vendors</span>
                        </Link>
                    </div>

                    {/* Vendor Profile Header Card */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#161B26] p-4 sm:p-5 shadow-sm transition-colors duration-300">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                <Avatar className="h-12 w-12 sm:h-14 sm:w-14 border border-slate-200 dark:border-slate-700 shrink-0">
                                    <AvatarFallback
                                        className={`${avatarClass} text-base sm:text-lg font-bold`}
                                    >
                                        {(vendor.first_name || 'V')[0]}
                                        {(vendor.last_name || 'N')[0]}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
                                            {vendorFullName}
                                        </h1>
                                        {payerRatingBadge}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                        {vendor.email && (
                                            <span className="inline-flex items-center gap-1">
                                                <Mail className="w-3.5 h-3.5 text-slate-400" />
                                                {vendor.email}
                                            </span>
                                        )}
                                        {vendor.contact_number && (
                                            <span className="inline-flex items-center gap-1">
                                                <Phone className="w-3.5 h-3.5 text-slate-400" />
                                                {vendor.contact_number}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col items-start md:items-end self-start md:self-auto">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Total Balance
                                </span>
                                <span
                                    className={`text-lg sm:text-xl font-bold ${
                                        totalBalance > 0
                                            ? 'text-red-600 dark:text-red-400'
                                            : 'text-emerald-600 dark:text-emerald-400'
                                    }`}
                                >
                                    ₱
                                    {totalBalance.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                    })}
                                </span>
                                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                    of ₱
                                    {yearlyTotal.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                    })}
                                    /yr
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Active Stalls Container (Same as Vendor Payment History) */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-3 sm:p-4 transition-colors duration-300">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-blue-900 dark:text-blue-100">
                                        Select Stall to View Payment Ledger
                                    </h2>
                                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                        Choose an active rented unit below to
                                        inspect its billing schedule and payment
                                        history records
                                    </p>
                                </div>
                            </div>
                        </div>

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
        </>
    );
}

const breadcrumbs = [
    { title: 'Payments History', href: '/rcc/payments-history' },
    { title: 'Vendor Stalls', href: '#' },
];

VendorStallsPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorStallsPage;
