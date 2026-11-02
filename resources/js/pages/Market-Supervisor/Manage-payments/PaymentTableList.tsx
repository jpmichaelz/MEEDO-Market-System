import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { History, Phone, Store } from 'lucide-react';
import { useMemo } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';

import {
    avatarRatingStyles,
    medals,
    payerRowBg,
    ratingConfig,
} from '@/consts/color';
import type { VendorPaymentRow } from './payment_types';
import { PaymentTableMobileCards } from './PaymentTableMobileCards';

const cellClass = 'px-2.5 py-1.5 md:py-2 text-xs';

interface PaymentTableListProps {
    vendors: VendorPaymentRow[];
    loading?: boolean;
}

export default function PaymentTableList({
    vendors,
    loading = false,
}: PaymentTableListProps) {
    const handleViewVendorStalls = (vendor: VendorPaymentRow) => {
        if (vendor.active_stalls.length === 1) {
            router.visit(
                `/market-supervisor/manage-payments/rental/${vendor.active_stalls[0].rental_id}`,
            );
            return;
        }
        router.visit(`/market-supervisor/manage-payments/vendor/${vendor.id}`);
    };

    // Compute top 3 good payer vendor IDs (by paid bill count, descending)
    const top3Ids = useMemo(() => {
        let candidates = vendors.filter((v) => v.payer_rating === 'good');
        if (candidates.length === 0) {
            candidates = vendors;
        }
        const ranked = candidates
            .map((v) => {
                const totalPayments = v.active_stalls.reduce(
                    (sum, s) => sum + s.payments.length,
                    0,
                );
                return { id: v.id, score: totalPayments };
            })
            .sort((a, b) => b.score - a.score)
            .filter((v) => v.score > 0)
            .slice(0, 3);
        return new Map(ranked.map((p, i) => [p.id, i]));
    }, [vendors]);

    const columns: ColumnDef<VendorPaymentRow>[] = [
        {
            accessorKey: 'vendor_name',
            header: 'Vendor',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const vendor = row.original;
                const medalIndex = top3Ids.get(vendor.id);
                const avatarClass =
                    avatarRatingStyles[vendor.payer_rating] ??
                    'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';

                return (
                    <div className="flex items-center gap-2 sm:gap-2.5">
                        {medalIndex !== undefined && (
                            <span
                                className="text-lg sm:text-xl leading-none shrink-0 animate-bounce"
                                title={`Top ${medalIndex + 1} Payer`}
                            >
                                {medals[medalIndex]}
                            </span>
                        )}
                        <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border border-slate-200 dark:border-slate-700">
                            <AvatarFallback
                                className={`${avatarClass} text-[10px] sm:text-xs font-bold`}
                            >
                                {vendor.first_name[0]}
                                {vendor.last_name[0]}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 block truncate">
                                {vendor.first_name} {vendor.last_name}
                            </span>
                            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate block">
                                {vendor.email}
                            </span>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'active_stalls',
            header: 'Active Stalls',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const stalls = row.original.active_stalls;
                const preview = stalls
                    .slice(0, 2)
                    .map((s) => s.stall.stall_number)
                    .join(', ');
                const extra = stalls.length > 2 ? ` +${stalls.length - 2}` : '';

                return (
                    <div className="flex items-center gap-1.5">
                        <Store className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                            {stalls.length === 0 ? '—' : `${preview}${extra}`}
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
                            ({stalls.length})
                        </span>
                    </div>
                );
            },
        },
        {
            id: 'total_balance',
            header: 'Balance Due',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const stalls = row.original.active_stalls;
                const totalBalanceDue = stalls.reduce(
                    (sum, s) => sum + (s.current_balance ?? s.balance ?? 0),
                    0,
                );
                const overdueStalls = stalls.filter(
                    (s) => s.payment_status === 'overdue' || s.status === 'overdue',
                );
                const hasOverdue = overdueStalls.length > 0;
                const maxOverdueMonths = Math.max(
                    0,
                    ...overdueStalls.map((s) => s.overdue_months || 1),
                );

                return (
                    <div className="flex flex-col">
                        <span
                            className={`text-xs sm:text-xs font-bold ${
                                totalBalanceDue > 0
                                    ? hasOverdue
                                        ? 'text-rose-600 dark:text-rose-400'
                                        : 'text-blue-600 dark:text-blue-400'
                                    : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                        >
                            {totalBalanceDue > 0
                                ? `₱${totalBalanceDue.toLocaleString('en-PH', {
                                      minimumFractionDigits: 2,
                                  })}`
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
                );
            },
        },
        {
            id: 'payer_rating',
            header: 'Payer Rating',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const vendor = row.original;
                const cfg =
                    ratingConfig[vendor.payer_rating] ?? ratingConfig.neutral;

                return (
                    <div className="flex items-center gap-1.5">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold ${cfg.bg} ${cfg.text}`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`}
                            />
                            {cfg.label}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'contact_number',
            header: 'Contact',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{vendor.contact_number || '—'}</span>
                    </div>
                );
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <div className="flex items-center justify-center">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2.5 text-xs font-medium gap-1.5 text-blue-700 bg-blue-50/70 hover:bg-blue-100 hover:text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60 dark:hover:bg-blue-900/40 cursor-pointer shadow-2xs"
                            onClick={() => handleViewVendorStalls(vendor)}
                            aria-label={`View history for ${vendor.first_name} ${vendor.last_name}`}
                        >
                            <History className="h-3.5 w-3.5 shrink-0" />
                            <span>View History</span>
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <PaymentTableMobileCards
                vendors={vendors}
                loading={loading}
                onSelectVendor={handleViewVendorStalls}
                top3Ids={top3Ids}
            />
            <div className="hidden md:block bg-blue-50/70 dark:bg-blue-900/20 p-2 sm:p-2.5 md:p-3 overflow-x-auto">
                <DataTable
                    columns={columns}
                    data={vendors}
                    loading={loading}
                    emptyMessage="No vendors with active stalls found"
                    enableRowSelection={false}
                    getRowClassName={(vendor) =>
                        payerRowBg[vendor.payer_rating] ?? ''
                    }
                />
            </div>
        </>
    );
}
