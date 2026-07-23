import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Phone, Store } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { PayerRating, VendorPaymentRow } from './payment_types';
import { PaymentTableMobileCards } from './PaymentTableMobileCards';
import ViewModal from './View';

const cellClass = 'px-4 py-3.5';

const ratingConfig: Record<
    PayerRating,
    { label: string; dot: string; text: string; bg: string }
> = {
    good: {
        label: 'Good Payer',
        dot: 'bg-emerald-400',
        text: 'text-emerald-800 dark:text-emerald-300',
        bg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-700/40',
    },
    bad: {
        label: 'Bad Payer',
        dot: 'bg-red-400',
        text: 'text-red-800 dark:text-red-300',
        bg: 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700/40',
    },
    neutral: {
        label: 'Neutral',
        dot: 'bg-amber-400',
        text: 'text-amber-800 dark:text-amber-300',
        bg: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/40',
    },
};

const medals = ['🥇', '🥈', '🥉'] as const;

interface PaymentTableListProps {
    vendors: VendorPaymentRow[];
    loading?: boolean;
}

export default function PaymentTableList({
    vendors,
    loading = false,
}: PaymentTableListProps) {
    const [selectedVendor, setSelectedVendor] =
        useState<VendorPaymentRow | null>(null);

    // Compute top 3 good payer vendor IDs (by paid bill ratio, descending)
    const top3Ids = useMemo(() => {
        const goodPayers = vendors
            .filter((v) => v.payer_rating === 'good')
            .map((v) => {
                const totalBills = v.active_stalls.reduce(
                    (sum, s) => sum + s.payments.length,
                    0,
                );
                return { id: v.id, score: totalBills };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
        return new Map(goodPayers.map((p, i) => [p.id, i]));
    }, [vendors]);

    const columns: ColumnDef<VendorPaymentRow>[] = [
        {
            accessorKey: 'vendor_name',
            header: 'Vendor',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const vendor = row.original;
                const medalIndex = top3Ids.get(vendor.id);
                const avatarStyles: Record<PayerRating, string> = {
                    good: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
                    bad: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300',
                    neutral:
                        'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
                };
                const avatarClass =
                    avatarStyles[vendor.payer_rating] ??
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
                        <div className="min-w-0">
                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block truncate">
                                {vendor.first_name} {vendor.last_name}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 truncate block">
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
                    <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="text-sm text-center font-medium text-slate-900 dark:text-slate-100">
                            {stalls.length === 0 ? '—' : `${preview}${extra}`}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            ({stalls.length})
                        </span>
                    </div>
                );
            },
        },
        {
            id: 'monthly_rent',
            header: 'Monthly Rent',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const totalMonthly = row.original.active_stalls.reduce(
                    (sum, s) => sum + s.monthly_rent,
                    0,
                );
                return (
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        ₱
                        {totalMonthly.toLocaleString('en-PH', {
                            minimumFractionDigits: 2,
                        })}
                    </span>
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
                return (
                    <div className="flex items-center justify-center">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 px-3 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                            onClick={() => setSelectedVendor(vendor)}
                        >
                            <Eye className="h-4 w-4" />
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
                setSelectedVendor={setSelectedVendor}
                top3Ids={top3Ids}
            />
            <div className="hidden lg:block bg-blue-50/70 dark:bg-blue-900/20 p-4 md:p-5">
                <DataTable
                    columns={columns}
                    data={vendors}
                    loading={loading}
                    emptyMessage="No vendors with active stalls found"
                    enableRowSelection={false}
                    getRowClassName={(vendor) => {
                        const bgStyles: Record<PayerRating, string> = {
                            good: 'bg-emerald-50/70 hover:bg-emerald-100/80 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 transition-colors duration-150',
                            bad: 'bg-red-50/70 hover:bg-red-100/80 dark:bg-red-950/30 dark:hover:bg-red-900/40 transition-colors duration-150',
                            neutral:
                                'bg-amber-50/50 hover:bg-amber-100/70 dark:bg-amber-950/15 dark:hover:bg-amber-900/30 transition-colors duration-150',
                        };
                        return bgStyles[vendor.payer_rating] ?? '';
                    }}
                />
            </div>
            <ViewModal
                selectedVendor={selectedVendor}
                setSelectedVendor={setSelectedVendor}
            />
        </>
    );
}
