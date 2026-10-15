import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import {
    avatarRatingStyles,
    medals,
    payerRowBg,
    ratingConfig,
} from '@/consts/color';
import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Phone, Store } from 'lucide-react';
import { useMemo } from 'react';
import { PaymentsHistoryTableMobileCards } from './PaymentsHistoryTableMobileCards';
import type { VendorPaymentRow } from './types';

const cellClass = 'px-2.5 py-1.5 md:py-2 text-xs';

interface PaymentsHistoryTableProps {
    vendors: VendorPaymentRow[];
    loading?: boolean;
}

export default function PaymentsHistoryTable({
    vendors,
    loading = false,
}: PaymentsHistoryTableProps) {
    const handleViewVendorStalls = (vendor: VendorPaymentRow) => {
        if (vendor.active_stalls.length === 1) {
            router.visit(
                `/rcc/payments-history/rental/${vendor.active_stalls[0].rental_id}`,
            );
            return;
        }
        router.visit(`/rcc/payments-history/vendor/${vendor.id}`);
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
                    <div className="flex items-center gap-3">
                        {medalIndex !== undefined && (
                            <span
                                className="text-2xl leading-none shrink-0 animate-bounce"
                                title={`Top ${medalIndex + 1} Payer`}
                            >
                                {medals[medalIndex]}
                            </span>
                        )}
                        <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-700">
                            <AvatarFallback
                                className={`${avatarClass} text-xs font-bold`}
                            >
                                {vendor.first_name[0]}
                                {vendor.last_name[0]}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 ">
                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block whitespace-normal break-words leading-tight">
                                {vendor.first_name} {vendor.last_name}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 block whitespace-normal break-all leading-tight mt-0.5">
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
                    .slice(0, 3)
                    .map((s) => s.stall.stall_number)
                    .join(', ');
                const extra = stalls.length > 3 ? ` +${stalls.length - 3}` : '';

                return (
                    <div className="flex items-center gap-1.5 whitespace-normal break-words max-w-[200px]">
                        <Store className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {stalls.length === 0 ? '—' : `${preview}${extra}`}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            ({stalls.length})
                        </span>
                    </div>
                );
            },
        },
        {
            id: 'total_balance',
            header: 'Total Balance',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const stalls = row.original.active_stalls;
                const yearlyTotal = stalls.reduce(
                    (sum, s) => sum + s.monthly_rent * 12,
                    0,
                );
                const totalPaid = stalls.reduce(
                    (sum, s) =>
                        sum + s.payments.reduce((ps, p) => ps + p.amount, 0),
                    0,
                );
                const balance = yearlyTotal - totalPaid;

                return (
                    <div className="flex flex-col">
                        <span
                            className={`text-sm font-bold ${
                                balance > 0
                                    ? 'text-red-600 dark:text-red-400'
                                    : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                        >
                            ₱
                            {balance.toLocaleString('en-PH', {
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
                    <div className="flex items-center gap-2">
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.bg} ${cfg.text}`}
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
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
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
                const vendorFullName =
                    `${vendor.first_name} ${vendor.last_name}`.trim() ||
                    'Vendor';
                return (
                    <TooltipProvider>
                        <div className="flex items-center justify-center">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-9 px-3 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                                        onClick={() =>
                                            handleViewVendorStalls(vendor)
                                        }
                                        aria-label={`View payment ledger for ${vendorFullName}`}
                                    >
                                        <Eye className="h-4 w-4" />
                                        <span className="sr-only">
                                            View payment ledger for{' '}
                                            {vendorFullName}
                                        </span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    {vendor.active_stalls.length === 1
                                        ? 'View Payment Ledger'
                                        : 'View Stalls & Payment History'}
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                );
            },
        },
    ];

    return (
        <>
            <PaymentsHistoryTableMobileCards
                vendors={vendors}
                loading={loading}
                onSelectVendor={handleViewVendorStalls}
                top3Ids={top3Ids}
            />
            <div className="hidden lg:block overflow-x-auto">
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
