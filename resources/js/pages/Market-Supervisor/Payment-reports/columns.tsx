import type { ColumnDef } from '@tanstack/react-table';
import { PaymentStatusBadge, StallStatusBadge } from './components/StatusBadge';
import type { PaymentHistoryItem, StallOccupancyItem } from './type';

export const paymentColumns: ColumnDef<PaymentHistoryItem>[] = [
    {
        accessorKey: 'ref',
        header: 'Reference',
        cell: ({ row }) => (
            <span className="font-mono bg-blue-50/60 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-800 text-[11px] font-semibold">
                {row.original.ref}
            </span>
        ),
    },
    {
        accessorKey: 'vendor',
        header: 'Vendor',
        cell: ({ row }) => (
            <span className="font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                {row.original.vendor}
            </span>
        ),
    },
    {
        accessorKey: 'stall_number',
        header: 'Stall No.',
        cell: ({ row }) => (
            <span className="font-mono font-bold text-slate-600 dark:text-slate-400">
                {row.original.stall_number}
            </span>
        ),
    },
    {
        accessorKey: 'amount',
        header: 'Amount Paid',
        cell: ({ row }) => (
            <span className="flex items-center gap-1 font-bold text-slate-900 dark:text-slate-100">
                <span className="text-slate-400 font-normal">₱</span>
                {row.original.amount.toLocaleString('en-PH')}.00
            </span>
        ),
    },
    {
        accessorKey: 'payment_method',
        header: 'Method',
        cell: ({ row }) => (
            <span className="text-xs px-2 py-1 rounded bg-slate-100 dark:bg-gray-800 border border-slate-200/50 dark:border-gray-700/50 text-slate-700 dark:text-slate-300 font-medium">
                {row.original.payment_method}
            </span>
        ),
    },
    {
        accessorKey: 'balance',
        header: 'Balance',
        cell: ({ row }) => (
            <span className="font-mono text-slate-600 dark:text-slate-400">
                {row.original.balance > 0 ? (
                    <span className="text-rose-600 dark:text-rose-400 font-medium">
                        ₱{row.original.balance.toLocaleString('en-PH')}.00
                    </span>
                ) : (
                    <span className="text-slate-400">—</span>
                )}
            </span>
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
    },
    {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ row }) => (
            <span className="text-slate-500/90 dark:text-slate-400/90 whitespace-nowrap font-mono text-[11px]">
                {row.original.date}
            </span>
        ),
    },
];

export const occupancyColumns: ColumnDef<StallOccupancyItem>[] = [
    {
        accessorKey: 'stall_number',
        header: 'Stall No.',
        cell: ({ row }) => (
            <span className="font-mono font-black text-blue-700 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                {row.original.stall_number}
            </span>
        ),
    },
    {
        accessorKey: 'vendor_name',
        header: 'Vendor Name',
        cell: ({ row }) => (
            <span className="font-semibold text-slate-800 dark:text-slate-200">
                {row.original.vendor_name || (
                    <span className="text-slate-400 dark:text-slate-500 italic font-normal">
                        Vacant
                    </span>
                )}
            </span>
        ),
    },
    {
        accessorKey: 'section_name',
        header: 'Section',
        cell: ({ row }) => (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900/50">
                {row.original.section_name}
            </span>
        ),
    },
    {
        accessorKey: 'establishment_name',
        header: 'Establishment',
        cell: ({ row }) => (
            <span className="capitalize text-slate-600 dark:text-slate-400 font-medium">
                {row.original.establishment_name.replace(/_/g, ' ')}
            </span>
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StallStatusBadge status={row.original.status} />,
    },
    {
        accessorKey: 'contact_no',
        header: 'Contact No.',
        cell: ({ row }) => (
            <span className="font-mono text-xs">
                {row.original.contact_no}
            </span>
        ),
    },
    {
        accessorKey: 'date_occupied',
        header: 'Date Occupied',
        cell: ({ row }) => (
            <span className="font-mono text-xs text-slate-500">
                {row.original.date_occupied}
            </span>
        ),
    },
];
