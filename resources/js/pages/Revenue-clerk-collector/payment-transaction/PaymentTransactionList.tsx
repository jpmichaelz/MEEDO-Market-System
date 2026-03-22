import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

// Define the Payment interface for type safety
interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    balance?: number;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    status: 'pending' | 'completed' | 'partial' | 'failed' | 'refunded';
    paymentDate: string;
    description?: string;
    stallNumber?: string;
    createdAt: string;
}

// Props for the component
interface PaymentTransactionListProps {
    payments: Payment[]; // list of payments to display
    onView?: (payment: Payment) => void; // callback when view button is clicked
    onEdit?: (payment: Payment) => void; // callback when edit button is clicked
    onDelete?: (payment: Payment) => void; // callback when delete button is clicked
    onAddNew?: () => void; // callback to add a new payment
}

// Helper function to return badge styles based on payment status
const getStatusBadge = (status: string) => {
    const variants = {
        completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        pending: 'bg-amber-50 text-amber-700 border-amber-200',
        failed: 'bg-red-50 text-red-700 border-red-200',
        refunded: 'bg-slate-50 text-slate-700 border-slate-200',
    };

    return variants[status as keyof typeof variants] || variants.pending;
};

// Helper function to return badge styles based on payment type
const getPaymentTypeBadge = (type: string) => {
    const variants = {
        rental: 'bg-blue-50 text-blue-700 border-blue-200',
        water_billing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    };

    return variants[type as keyof typeof variants] || variants.rental;
};

// Main PaymentTransactionList component
export default function PaymentTransactionList({
    payments,
    onView,
    onEdit,
    onDelete,
}: PaymentTransactionListProps) {
    return (
        <div className="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <Table className="w-full">
                    {/* Table Header */}
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="hover:bg-transparent">
                            {/* ID column */}
                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                #ID
                            </TableHead>

                            {/* Vendor */}
                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                Vendor
                            </TableHead>

                            {/* Payment Type */}
                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Payment Type
                            </TableHead>

                            {/* Amount */}
                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Amount (₱)
                            </TableHead>

                            {/* Stall */}
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Stall
                            </TableHead>

                            {/* Balance */}
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Balance
                            </TableHead>

                            {/* Status */}
                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Status
                            </TableHead>

                            {/* Payment Date */}
                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Payment Date
                            </TableHead>

                            {/* Actions */}
                            <TableHead className="text-center pr-6 w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    {/* Table Body */}
                    <TableBody>
                        {!payments || payments.length === 0 ? (
                            <TableRow>
                                <td colSpan={9} className="h-48 text-center">
                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                        <p className="text-sm font-semibold text-slate-900">
                                            No payment transactions found
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Try adjusting your search or
                                            filters.
                                        </p>
                                    </div>
                                </td>
                            </TableRow>
                        ) : (
                            payments.map((payment) => (
                                <TableRow key={payment.id}>
                                    {/* ID */}
                                    <td className="text-sm font-medium px-2 py-1">
                                        {payment.referenceNumber}
                                    </td>

                                    {/* Vendor Name */}
                                    <td className="text-sm px-2 py-1">
                                        {payment.vendorName}
                                    </td>

                                    {/* Payment Type Badge */}
                                    <td className="text-center px-2 py-1">
                                        <span
                                            className={`inline-flex px-2 py-1 text-[10px] font-semibold rounded-lg border ${getPaymentTypeBadge(
                                                payment.paymentType,
                                            )}`}
                                        >
                                            {payment.paymentType.replace(
                                                '_',
                                                ' ',
                                            )}
                                        </span>
                                    </td>

                                    {/* Amount */}
                                    <td className="text-center px-2 py-1">
                                        ₱{payment.amount.toLocaleString()}
                                    </td>

                                    {/* Stall Number */}
                                    <td className="text-center px-2 py-1">
                                        {payment.stallNumber || '-'}
                                    </td>

                                    {/* Balance */}
                                    <td className="text-center px-2 py-1">
                                        {payment.balance !== undefined
                                            ? `₱${payment.balance.toLocaleString()}`
                                            : '-'}
                                    </td>

                                    {/* Payment Status Badge with Partial Balance */}
                                    <td className="text-center px-2 py-1">
                                        <span
                                            className={`inline-flex px-2 py-1 text-[10px] font-semibold rounded-lg border ${getStatusBadge(
                                                payment.status,
                                            )}`}
                                        >
                                            {payment.status === 'partial'
                                                ? `Partial (₱${payment.balance?.toLocaleString()} remaining)`
                                                : payment.status
                                                      .charAt(0)
                                                      .toUpperCase() +
                                                  payment.status.slice(1)}
                                        </span>
                                    </td>

                                    {/* Payment Date */}
                                    <td className="text-center px-2 py-1">
                                        {payment.paymentDate
                                            ? new Date(
                                                  payment.paymentDate,
                                              ).toLocaleDateString()
                                            : '-'}
                                    </td>

                                    {/* Actions */}
                                    <td className="text-center px-2 py-1 space-x-1">
                                        {onView && (
                                            <button
                                                onClick={() => onView(payment)}
                                                className="px-2 py-1 bg-blue-50 text-blue-700 rounded"
                                            >
                                                View
                                            </button>
                                        )}
                                        {onEdit && (
                                            <button
                                                onClick={() => onEdit(payment)}
                                                className="px-2 py-1 bg-amber-50 text-amber-700 rounded"
                                            >
                                                Edit
                                            </button>
                                        )}
                                        {onDelete && (
                                            <button
                                                onClick={() =>
                                                    onDelete(payment)
                                                }
                                                className="px-2 py-1 bg-red-50 text-red-700 rounded"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </td>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
