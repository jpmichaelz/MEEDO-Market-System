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

import { normalizePaymentStatus, ratingConfig } from '@/consts/color';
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

    const { totalBalanceDue, hasOverdue, maxOverdueMonths } = useMemo(() => {
        const due = active_stalls.reduce(
            (sum, s) => sum + (s.current_balance ?? s.balance ?? 0),
            0,
        );
        const overdueStalls = active_stalls.filter(
            (s) => s.payment_status === 'overdue' || s.status === 'overdue',
        );
        const overdue = overdueStalls.length > 0;
        const maxMonths = Math.max(
            0,
            ...overdueStalls.map((s) => s.overdue_months || 1),
        );
        return {
            totalBalanceDue: due,
            hasOverdue: overdue,
            maxOverdueMonths: maxMonths,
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
            const normalizedStallStatus =
                normalizePaymentStatus(effectiveStatus);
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
    return (
        <>
            <Head title={`Active Stalls - ${vendorFullName}`} />
            <div className="w-full bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-24 sm:pb-28 md:pb-3 transition-colors duration-300">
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

                    {/* Main unified container – everything stall-related */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Unified Header: Vendor Profile & Micro-stats */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3.5 py-3 sm:px-5 sm:py-3.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                {/* Left: Vendor Info & Contact Badges */}
                                <div className="space-y-1.5 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
                                            {vendorFullName}
                                        </h1>
                                        {payerRatingBadge}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                                        {vendor.email && (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 font-medium shadow-2xs">
                                                <Mail className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                                <span className="truncate max-w-[190px] sm:max-w-none">
                                                    {vendor.email}
                                                </span>
                                            </span>
                                        )}
                                        {vendor.contact_number && (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 font-medium shadow-2xs">
                                                <Phone className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                <span>
                                                    {vendor.contact_number}
                                                </span>
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Right: Balance Due Stat Chip */}
                                <div className="flex items-center sm:flex-col sm:items-end justify-between px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/60 shadow-2xs shrink-0 gap-0.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Balance Due
                                    </span>
                                    <div className="flex flex-col sm:items-end">
                                        <span
                                            className={`text-base sm:text-lg font-black font-mono tracking-tight ${
                                                totalBalanceDue > 0
                                                    ? hasOverdue
                                                        ? 'text-rose-600 dark:text-rose-400'
                                                        : 'text-blue-600 dark:text-blue-400'
                                                    : 'text-emerald-600 dark:text-emerald-400'
                                            }`}
                                        >
                                            {totalBalanceDue > 0
                                                ? `₱${totalBalanceDue.toLocaleString(
                                                      'en-PH',
                                                      {
                                                          minimumFractionDigits: 2,
                                                      },
                                                  )}`
                                                : '₱0.00 Due'}
                                        </span>
                                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                            {totalBalanceDue > 0
                                                ? hasOverdue
                                                    ? maxOverdueMonths > 1
                                                        ? `Overdue by ${maxOverdueMonths} months`
                                                        : 'Overdue by 1 month'
                                                    : 'Due this month'
                                                : 'Paid for this month'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content Body with Padding */}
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
    { title: 'Payments History', href: '/rcc/payments-history' },
    { title: 'Vendor Stalls', href: '#' },
];

VendorStallsPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorStallsPage;
