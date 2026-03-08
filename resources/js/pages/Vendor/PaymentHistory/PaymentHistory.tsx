import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Download, Eye, Receipt } from 'lucide-react';

// Combined payment data structure - would come from backend API
interface Payment {
    id: number;
    type: 'rental' | 'water';
    reference: string;
    description: string;
    amount: number;
    status: string;
    due_date: string;
    payment_date: string | null;
    payment_method: string | null;
    rental_id: number;
    receipt_url: string | null;
}

// Mock data that matches your database structure
const mockPayments: Payment[] = [
    {
        id: 1,
        type: 'rental',
        reference: 'RP-2024-001',
        description: 'Monthly Stall Rental - January 2024',
        amount: 1500.0,
        status: 'completed',
        due_date: '2024-01-10',
        payment_date: '2024-01-08',
        payment_method: 'GCash',
        rental_id: 1,
        receipt_url: '/receipts/rp-2024-001.pdf',
    },
    {
        id: 2,
        type: 'water',
        reference: 'WB-2024-001',
        description: 'Water Billing - December 2023 (8 units @ ₱109.46)',
        amount: 875.68,
        status: 'completed',
        due_date: '2024-01-15',
        payment_date: '2024-01-12',
        payment_method: 'Bank Transfer',
        rental_id: 1,
        receipt_url: '/receipts/wb-2024-001.pdf',
    },
    {
        id: 3,
        type: 'rental',
        reference: 'RP-2024-002',
        description: 'Monthly Stall Rental - February 2024',
        amount: 1500.0,
        status: 'pending',
        due_date: '2024-02-10',
        payment_date: null,
        payment_method: null,
        rental_id: 1,
        receipt_url: null,
    },
    {
        id: 4,
        type: 'water',
        reference: 'WB-2024-002',
        description: 'Water Billing - January 2024 (12 units @ ₱109.46)',
        amount: 1313.52,
        status: 'overdue',
        due_date: '2024-02-15',
        payment_date: null,
        payment_method: null,
        rental_id: 1,
        receipt_url: null,
    },
];

const breadcrumbs = [
    { title: 'Payment History', href: '/vendor/payment-history' },
];

export default function PaymentHistory() {
    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Get type badge styling
    const getTypeBadge = (type: 'rental' | 'water') => {
        if (type === 'rental') {
            return (
                <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900 text-[10px] font-bold">
                    Rental
                </Badge>
            );
        } else {
            return (
                <Badge className="bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/30 dark:text-cyan-400 dark:border-cyan-900 text-[10px] font-bold">
                    Water
                </Badge>
            );
        }
    };

    // Get status badge styling
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return (
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900 text-[10px] font-bold">
                        <span className="flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-emerald-500" />
                            Completed
                        </span>
                    </Badge>
                );
            case 'pending':
                return (
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900 text-[10px] font-bold">
                        <span className="flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-amber-500" />
                            Pending
                        </span>
                    </Badge>
                );
            case 'overdue':
                return (
                    <Badge className="bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900 text-[10px] font-bold">
                        <span className="flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-red-500 animate-pulse" />
                            Overdue
                        </span>
                    </Badge>
                );
            default:
                return (
                    <Badge variant="secondary" className="text-[10px]">
                        {status}
                    </Badge>
                );
        }
    };

    // Handle view receipt
    const handleViewReceipt = (payment: Payment) => {
        if (payment.receipt_url) {
            window.open(payment.receipt_url, '_blank');
        }
    };

    // Handle download receipt
    const handleDownloadReceipt = (payment: Payment) => {
        if (payment.receipt_url) {
            const link = document.createElement('a');
            link.href = payment.receipt_url;
            link.download = `receipt-${payment.reference}.pdf`;
            link.click();
        }
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-8 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-green-500/10 dark:border-green-500/20 bg-green-50/40 dark:bg-green-900/10 px-6 py-4 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Payment History
                                        </h1>
                                        <span className="rounded-md bg-green-600/10 dark:bg-green-500/20 border border-green-600/20 dark:border-green-500/30 px-2 py-0.5 text-xs font-bold text-green-700 dark:text-green-400 transition-colors duration-300">
                                            {mockPayments.length} Transactions
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        Track your rental payments and
                                        transaction history.
                                    </p>
                                </div>

                                {/* Summary Stats */}
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Total Paid
                                        </p>
                                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(
                                                mockPayments
                                                    .filter(
                                                        (p) =>
                                                            p.status ===
                                                            'completed',
                                                    )
                                                    .reduce(
                                                        (sum, p) =>
                                                            sum + p.amount,
                                                        0,
                                                    ),
                                            )}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Pending
                                        </p>
                                        <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                                            {formatCurrency(
                                                mockPayments
                                                    .filter(
                                                        (p) =>
                                                            p.status ===
                                                                'pending' ||
                                                            p.status ===
                                                                'overdue',
                                                    )
                                                    .reduce(
                                                        (sum, p) =>
                                                            sum + p.amount,
                                                        0,
                                                    ),
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payments Table */}
                        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <Table className="w-full">
                                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="w-[80px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Type
                                            </TableHead>
                                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                                Reference
                                            </TableHead>
                                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                                Description
                                            </TableHead>
                                            <TableHead className="w-[100px] text-right text-[11px] uppercase tracking-wider font-semibold">
                                                Amount
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Status
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Payment Date
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Due Date
                                            </TableHead>
                                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Method
                                            </TableHead>
                                            <TableHead className="text-center pr-6 w-[100px] text-[11px] uppercase tracking-wider font-semibold">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {mockPayments.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={9}
                                                    className="h-48 text-center"
                                                >
                                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                                            <Receipt className="h-8 w-8 text-slate-400" />
                                                        </div>
                                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                            No payment records
                                                            found
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Your payment history
                                                            will appear here
                                                            once you have
                                                            transactions.
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            mockPayments.map((payment) => (
                                                <TableRow
                                                    key={payment.id}
                                                    className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                                >
                                                    {/* Type */}
                                                    <TableCell className="py-4 text-center">
                                                        {getTypeBadge(
                                                            payment.type,
                                                        )}
                                                    </TableCell>

                                                    {/* Reference */}
                                                    <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                                        {payment.reference}
                                                    </TableCell>

                                                    {/* Description */}
                                                    <TableCell className="py-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                                {
                                                                    payment.description
                                                                }
                                                            </span>
                                                        </div>
                                                    </TableCell>

                                                    {/* Amount */}
                                                    <TableCell className="py-4 text-right">
                                                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                                            {formatCurrency(
                                                                payment.amount,
                                                            )}
                                                        </span>
                                                    </TableCell>

                                                    {/* Status */}
                                                    <TableCell className="py-4 text-center">
                                                        {getStatusBadge(
                                                            payment.status,
                                                        )}
                                                    </TableCell>

                                                    {/* Payment Date */}
                                                    <TableCell className="py-4 text-center">
                                                        <span className="text-xs text-slate-600 dark:text-slate-400">
                                                            {formatDate(
                                                                payment.payment_date,
                                                            )}
                                                        </span>
                                                    </TableCell>

                                                    {/* Due Date */}
                                                    <TableCell className="py-4 text-center">
                                                        <span
                                                            className={`text-xs ${payment.status === 'overdue' ? 'text-red-600 dark:text-red-400 font-medium' : 'text-slate-600 dark:text-slate-400'}`}
                                                        >
                                                            {formatDate(
                                                                payment.due_date,
                                                            )}
                                                        </span>
                                                    </TableCell>

                                                    {/* Payment Method */}
                                                    <TableCell className="py-4 text-center">
                                                        {payment.payment_method ? (
                                                            <Badge
                                                                variant="outline"
                                                                className="text-[10px]"
                                                            >
                                                                {
                                                                    payment.payment_method
                                                                }
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">
                                                                N/A
                                                            </span>
                                                        )}
                                                    </TableCell>

                                                    {/* Actions */}
                                                    <TableCell className="py-4 text-right pr-6">
                                                        <div className="flex items-center justify-end gap-1">
                                                            {payment.receipt_url && (
                                                                <>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                                        onClick={() =>
                                                                            handleViewReceipt(
                                                                                payment,
                                                                            )
                                                                        }
                                                                        title="View Receipt"
                                                                    >
                                                                        <Eye className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                                                        onClick={() =>
                                                                            handleDownloadReceipt(
                                                                                payment,
                                                                            )
                                                                        }
                                                                        title="Download Receipt"
                                                                    >
                                                                        <Download className="h-4 w-4" />
                                                                    </Button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
