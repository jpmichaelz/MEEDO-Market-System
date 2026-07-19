import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Phone, Store } from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { PaymentsHistoryTableMobileCards } from './PaymentsHistoryTableMobileCards';
import type { VendorPaymentRow } from './types';
import ViewModal from './View';

const cellClass = 'px-4 py-3.5';

interface PaymentsHistoryTableProps {
    vendors: VendorPaymentRow[];
    loading?: boolean;
}

export default function PaymentsHistoryTable({
    vendors,
    loading = false,
}: PaymentsHistoryTableProps) {
    const [selectedVendor, setSelectedVendor] =
        useState<VendorPaymentRow | null>(null);

    const columns: ColumnDef<VendorPaymentRow>[] = [
        {
            accessorKey: 'vendor_name',
            header: 'Vendor',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-700">
                            <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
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
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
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
            <PaymentsHistoryTableMobileCards
                vendors={vendors}
                loading={loading}
                setSelectedVendor={setSelectedVendor}
            />
            <div className="hidden lg:block bg-blue-50/70 dark:bg-blue-900/20 p-4 md:p-5">
                <DataTable
                    columns={columns}
                    data={vendors}
                    loading={loading}
                    emptyMessage="No vendors with active stalls found"
                    enableRowSelection={false}
                />
            </div>
            <ViewModal
                selectedVendor={selectedVendor}
                setSelectedVendor={setSelectedVendor}
            />
        </>
    );
}
