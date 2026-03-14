import { Head } from '@inertiajs/react';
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
import { Input } from '@/components/ui/input';
import { Search, Download, Eye, Receipt, Store } from 'lucide-react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payments History',
        href: '/rcc/payments-history',
    },
];

// Payment data structure - same as payment transaction
interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    paymentMethod: string;
    status: 'completed' | 'pending' | 'failed' | 'refunded';
    paymentDate: string;
    description: string;
    stallNumber?: string;
    dueDate?: string;
    receiptUrl?: string;
    createdAt: string;
}

// Mock payment data - same as payment transaction with additional fields
const payments: Payment[] = [
    {
        id: 1,
        referenceNumber: 'PAY-2024-001',
        vendorId: 'V023',
        vendorName: 'John Smith',
        vendorEmail: 'john.smith@email.com',
        paymentType: 'rental',
        amount: 5000,
        paymentMethod: 'cash',
        status: 'completed',
        paymentDate: '2024-06-15',
        dueDate: '2024-06-10',
        description: 'Monthly rental payment',
        stallNumber: 'B-15',
        receiptUrl: '/receipts/PAY-2024-001.pdf',
        createdAt: '2024-06-15T10:30:00Z',
    },
    {
        id: 2,
        referenceNumber: 'PAY-2024-002',
        vendorId: 'V045',
        vendorName: 'Jane Doe',
        vendorEmail: 'jane.doe@email.com',
        paymentType: 'water_billing',
        amount: 350,
        paymentMethod: 'gcash',
        status: 'completed',
        paymentDate: '2024-06-14',
        dueDate: '2024-06-12',
        description: 'Water bill payment',
        billingPeriod: 'June 2024',
        receiptUrl: '/receipts/PAY-2024-002.pdf',
        createdAt: '2024-06-14T14:20:00Z',
    },
    {
        id: 3,
        referenceNumber: 'PAY-2024-003',
        vendorId: 'V067',
        vendorName: 'Robert Johnson',
        vendorEmail: 'robert.johnson@email.com',
        paymentType: 'rental',
        amount: 4500,
        paymentMethod: 'bank_transfer',
        status: 'pending',
        paymentDate: '',
        dueDate: '2024-06-20',
        description: 'Monthly rental payment',
        stallNumber: 'A-08',
        receiptUrl: null,
        createdAt: '2024-06-16T09:15:00Z',
    },
    {
        id: 4,
        referenceNumber: 'PAY-2024-004',
        vendorId: 'V089',
        vendorName: 'Maria Garcia',
        vendorEmail: 'maria.garcia@email.com',
        paymentType: 'water_billing',
        amount: 280,
        paymentMethod: 'check',
        status: 'failed',
        paymentDate: '',
        dueDate: '2024-06-18',
        description: 'Water bill payment',
        billingPeriod: 'June 2024',
        receiptUrl: null,
        createdAt: '2024-06-17T11:45:00Z',
    },
    {
        id: 5,
        referenceNumber: 'PAY-2024-005',
        vendorId: 'V012',
        vendorName: 'David Chen',
        vendorEmail: 'david.chen@email.com',
        paymentType: 'rental',
        amount: 6000,
        paymentMethod: 'cash',
        status: 'refunded',
        paymentDate: '2024-06-10',
        dueDate: '2024-06-05',
        description: 'Monthly rental payment - refunded due to stall transfer',
        stallNumber: 'C-12',
        receiptUrl: '/receipts/PAY-2024-005.pdf',
        createdAt: '2024-06-10T16:30:00Z',
    },
];

export default function PaymentsHistory() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');

    // Filter payments
    const filteredPayments = payments.filter((payment) => {
        const matchesSearch = 
            payment.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.vendorEmail.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
        const matchesType = typeFilter === 'all' || payment.paymentType === typeFilter;
        
        return matchesSearch && matchesStatus && matchesType;
    });

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Get status badge styling
    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900';
            case 'pending':
                return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900';
            case 'failed':
                return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900';
            case 'refunded':
                return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950/30 dark:text-gray-400 dark:border-gray-900';
        }
    };

    // Get type badge styling
    const getPaymentTypeBadge = (type: string) => {
        const variants = {
            rental: 'bg-blue-50 text-blue-700 border-blue-200',
            water_billing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
        };
        return variants[type as keyof typeof variants] || variants.rental;
    };

    // Handle view receipt
    const handleViewReceipt = (payment: Payment) => {
        if (payment.receiptUrl) {
            window.open(payment.receiptUrl, '_blank');
        }
    };

    // Handle download receipt
    const handleDownloadReceipt = (payment: Payment) => {
        if (payment.receiptUrl) {
            const link = document.createElement('a');
            link.href = payment.receiptUrl;
            link.download = `receipt-${payment.referenceNumber}.pdf`;
            link.click();
        }
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments History" />
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-8 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-blue-500/10 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-900/10 px-6 py-4 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Payments History
                                        </h1>
                                        <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-500/30 px-2 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400 transition-colors duration-300">
                                            {filteredPayments.length} Transactions
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        View and manage all payment transactions history.
                                    </p>
                                </div>

                                {/* Summary Stats */}
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Total Completed
                                        </p>
                                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(
                                                payments
                                                    .filter((p) => p.status === 'completed')
                                                    .reduce((sum, p) => sum + p.amount, 0),
                                            )}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Pending
                                        </p>
                                        <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                                            {formatCurrency(
                                                payments
                                                    .filter((p) => p.status === 'pending')
                                                    .reduce((sum, p) => sum + p.amount, 0),
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Search and Filters */}
                        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                        <Input
                                            placeholder="Search by reference, vendor name, or email..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                    >
                                        <option value="all">All Status</option>
                                        <option value="completed">Completed</option>
                                        <option value="pending">Pending</option>
                                        <option value="failed">Failed</option>
                                        <option value="refunded">Refunded</option>
                                    </select>
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                    >
                                        <option value="all">All Types</option>
                                        <option value="rental">Rental</option>
                                        <option value="water_billing">Water Billing</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Payments Table */}
                        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                            <div className="overflow-x-auto">
                                <Table className="w-full">
                                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                                Reference
                                            </TableHead>
                                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                                Vendor
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Type
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Stall
                                            </TableHead>
                                            <TableHead className="w-[120px] text-right text-[11px] uppercase tracking-wider font-semibold">
                                                Amount (₱)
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
                                            <TableHead className="text-center pr-6 w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredPayments.length === 0 ? (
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
                                                            No payment records found
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Your payment history will appear here once you have transactions.
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredPayments.map((payment) => (
                                                <TableRow
                                                    key={payment.id}
                                                    className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                                >
                                                    {/* Reference */}
                                                    <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                                        {payment.referenceNumber}
                                                    </TableCell>

                                                    {/* Vendor */}
                                                    <TableCell className="py-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                                {payment.vendorName}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {payment.vendorEmail}
                                                            </span>
                                                        </div>
                                                    </TableCell>

                                                    {/* Type */}
                                                    <TableCell className="py-4 text-center">
                                                        <Badge
                                                            variant="outline"
                                                            className={`font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getPaymentTypeBadge(payment.paymentType)}`}
                                                        >
                                                            {payment.paymentType === 'rental' ? 'Rental' : 'Water Billing'}
                                                        </Badge>
                                                    </TableCell>

                                                    {/* Stall */}
                                                    <TableCell className="py-4 text-center">
                                                        <div className="flex items-center justify-center gap-1.5">
                                                            <Store className="h-3 w-3 text-blue-600" />
                                                            <span className="font-semibold text-sm text-blue-600">
                                                                {payment.stallNumber || 'N/A'}
                                                            </span>
                                                        </div>
                                                    </TableCell>

                                                    {/* Amount */}
                                                    <TableCell className="py-4 text-right">
                                                        <span className="font-bold text-sm text-green-600">
                                                            ₱{payment.amount.toLocaleString()}
                                                        </span>
                                                    </TableCell>

                                                    {/* Status */}
                                                    <TableCell className="py-4 text-center">
                                                        <Badge
                                                            variant="outline"
                                                            className={`font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getStatusBadge(payment.status)}`}
                                                        >
                                                            {payment.status}
                                                        </Badge>
                                                    </TableCell>

                                                    {/* Payment Date */}
                                                    <TableCell className="py-4 text-center">
                                                        <span className="text-xs text-slate-600 dark:text-slate-400">
                                                            {formatDate(payment.paymentDate)}
                                                        </span>
                                                    </TableCell>

                                                    {/* Due Date */}
                                                    <TableCell className="py-4 text-center">
                                                        <span
                                                            className={`text-xs ${payment.status === 'pending' ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-slate-600 dark:text-slate-400'}`}
                                                        >
                                                            {formatDate(payment.dueDate || '')}
                                                        </span>
                                                    </TableCell>

                                                    {/* Actions */}
                                                    <TableCell className="py-4 text-right pr-6">
                                                        <div className="flex items-center justify-end gap-1">
                                                            {payment.receiptUrl && (
                                                                <>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                                        onClick={() => handleViewReceipt(payment)}
                                                                        title="View Receipt"
                                                                    >
                                                                        <Eye className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                                                        onClick={() => handleDownloadReceipt(payment)}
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
