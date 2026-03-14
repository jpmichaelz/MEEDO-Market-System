import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Edit, Eye, MoreHorizontal, Search, Store, Trash2 } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payment Transactions',
        href: '/rcc/payment-transaction',
    },
];

// Mock payment data
const payments = [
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
        description: 'Monthly rental payment',
        stallNumber: 'B-15',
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
        description: 'Water bill payment',
        billingPeriod: 'June 2024',
        createdAt: '2024-06-14T14:20:00Z',
    },
    {
        id: 3,
        referenceNumber: 'PAY-2024-003',
        vendorId: 'V067',
        vendorName: 'Mike Johnson',
        vendorEmail: 'mike.j@email.com',
        paymentType: 'rental',
        amount: 4500,
        paymentMethod: 'bank_transfer',
        status: 'pending',
        paymentDate: '2024-06-16',
        description: 'Monthly rental payment',
        stallNumber: 'A-08',
        createdAt: '2024-06-16T09:15:00Z',
    },
    {
        id: 4,
        referenceNumber: 'PAY-2024-004',
        vendorId: 'V089',
        vendorName: 'Sarah Wilson',
        vendorEmail: 'sarah.w@email.com',
        paymentType: 'rental',
        amount: 7500,
        paymentMethod: 'check',
        status: 'completed',
        paymentDate: '2024-06-13',
        description: 'Quarterly rental payment',
        stallNumber: 'C-12',
        createdAt: '2024-06-13T16:45:00Z',
    },
    {
        id: 5,
        referenceNumber: 'PAY-2024-005',
        vendorId: 'V012',
        vendorName: 'Tom Brown',
        vendorEmail: 'tom.brown@email.com',
        paymentType: 'water_billing',
        amount: 280,
        paymentMethod: 'cash',
        status: 'failed',
        paymentDate: '2024-06-12',
        description: 'Water bill payment - insufficient funds',
        billingPeriod: 'June 2024',
        createdAt: '2024-06-12T11:30:00Z',
    },
];

// Helper functions
const getInitials = (first: string, last: string) => {
    const firstInitial = first?.[0] || '';
    const lastInitial = last?.[0] || '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
};

const getStatusBadge = (status: string) => {
    const variants = {
        completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        pending: 'bg-amber-50 text-amber-700 border-amber-200',
        failed: 'bg-red-50 text-red-700 border-red-200',
        refunded: 'bg-slate-50 text-slate-700 border-slate-200',
    };

    return variants[status as keyof typeof variants] || variants.pending;
};

const getPaymentTypeBadge = (type: string) => {
    const variants = {
        rental: 'bg-blue-50 text-blue-700 border-blue-200',
        water_billing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    };

    return variants[type as keyof typeof variants] || variants.rental;
};

export default function PaymentTransactionIndex() {
    const [selectedPayment, setSelectedPayment] = useState<
        (typeof payments)[0] | null
    >(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const handleViewPayment = (payment: (typeof payments)[0]) => {
        setSelectedPayment(payment);
        setIsViewModalOpen(true);
    };

    const handleEditPayment = (payment: (typeof payments)[0]) => {
        setSelectedPayment(payment);
        setIsEditModalOpen(true);
    };

    const handleCreatePayment = () => {
        setIsCreateModalOpen(true);
    };

    const handleCloseModals = () => {
        setIsViewModalOpen(false);
        setIsEditModalOpen(false);
        setIsCreateModalOpen(false);
        setSelectedPayment(null);
    };
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payment Transactions" />
            <div className="min-h-screen bg-gray-50 p-4">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Payment Transactions
                            </h1>
                            <p className="text-gray-600 text-sm mt-1">
                                Manage and track all payment transactions
                            </p>
                        </div>
                        <Button
                            onClick={handleCreatePayment}
                            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                        >
                            Process Payment
                        </Button>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Search by reference, vendor name, or email..."
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">All Status</option>
                                <option value="completed">Completed</option>
                                <option value="pending">Pending</option>
                                <option value="failed">Failed</option>
                                <option value="refunded">Refunded</option>
                            </select>
                            <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">All Types</option>
                                <option value="rental">Rental</option>
                                <option value="water_billing">
                                    Water Billing
                                </option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Payment Transactions Table */}
                <div className="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table className="w-full">
                            <TableHeader className="bg-slate-50/50">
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
                                    <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                        Amount (₱)
                                    </TableHead>
                                    <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                        Status
                                    </TableHead>
                                    <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                        Payment Date
                                    </TableHead>
                                    <TableHead className="text-center pr-6 w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {payments.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={8}
                                            className="h-48 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                                <div className="bg-slate-100 p-4 rounded-full mb-3">
                                                    <MoreHorizontal className="h-8 w-8 text-slate-400" />
                                                </div>
                                                <p className="text-sm font-semibold text-slate-900">
                                                    No payment transactions
                                                    found
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Try adjusting your search or
                                                    filters.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    payments.map((payment) => (
                                        <TableRow
                                            key={payment.id}
                                            className="group transition-colors hover:bg-slate-50/50"
                                        >
                                            {/* Reference Number */}
                                            <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                                {payment.referenceNumber}
                                            </TableCell>

                                            {/* Vendor with Avatar */}
                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8 border border-slate-200">
                                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] font-bold">
                                                            {getInitials(
                                                                payment.vendorName.split(
                                                                    ' ',
                                                                )[0] || '',
                                                                payment.vendorName.split(
                                                                    ' ',
                                                                )[1] || '',
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <span className="font-semibold text-sm text-slate-900 tracking-tight block">
                                                            {payment.vendorName}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {
                                                                payment.vendorEmail
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {/* Payment Type */}
                                            <TableCell className="py-4 text-center">
                                                <Badge
                                                    variant="outline"
                                                    className={`font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getPaymentTypeBadge(payment.paymentType)}`}
                                                >
                                                    {payment.paymentType ===
                                                    'rental'
                                                        ? 'Rental'
                                                        : 'Water Billing'}
                                                </Badge>
                                            </TableCell>

                                            {/* Stall */}
                                            <TableCell className="py-4 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <Store className="h-3 w-3 text-blue-600" />
                                                    <span className="font-semibold text-sm text-blue-600">
                                                        {payment.stallNumber ||
                                                            'N/A'}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            {/* Amount */}
                                            <TableCell className="py-4 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <span className="font-semibold text-sm text-green-600">
                                                        ₱
                                                        {payment.amount.toLocaleString()}
                                                    </span>
                                                </div>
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
                                            <TableCell className="py-4">
                                                <div className="flex flex-col">
                                                    <span className="text-xs text-slate-600">
                                                        {new Date(
                                                            payment.paymentDate,
                                                        ).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(
                                                            payment.createdAt,
                                                        ).toLocaleTimeString()}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell className="py-4 text-right pr-6">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50"
                                                        onClick={() =>
                                                            handleViewPayment(
                                                                payment,
                                                            )
                                                        }
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 hover:text-amber-600 hover:bg-amber-50"
                                                        onClick={() =>
                                                            handleEditPayment(
                                                                payment,
                                                            )
                                                        }
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {/* View Payment Modal */}
                <Dialog
                    open={isViewModalOpen}
                    onOpenChange={setIsViewModalOpen}
                >
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Payment Details</DialogTitle>
                        </DialogHeader>
                        {selectedPayment && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Reference Number
                                        </label>
                                        <p className="text-sm font-semibold">
                                            {selectedPayment.referenceNumber}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Status
                                        </label>
                                        <Badge
                                            className={getStatusBadge(
                                                selectedPayment.status,
                                            )}
                                        >
                                            {selectedPayment.status}
                                        </Badge>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Vendor
                                        </label>
                                        <p className="text-sm font-semibold">
                                            {selectedPayment.vendorName}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Amount
                                        </label>
                                        <p className="text-sm font-semibold text-green-600">
                                            ₱
                                            {selectedPayment.amount.toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Payment Type
                                        </label>
                                        <p className="text-sm font-semibold">
                                            {selectedPayment.paymentType ===
                                            'rental'
                                                ? 'Rental'
                                                : 'Water Billing'}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Stall
                                        </label>
                                        <p className="text-sm font-semibold">
                                            {selectedPayment.stallNumber ||
                                                'N/A'}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Description
                                    </label>
                                    <p className="text-sm">
                                        {selectedPayment.description}
                                    </p>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Edit Payment Modal */}
                <Dialog
                    open={isEditModalOpen}
                    onOpenChange={setIsEditModalOpen}
                >
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Edit Payment</DialogTitle>
                        </DialogHeader>
                        {selectedPayment && (
                            <div className="space-y-4">
                                <div className="text-sm text-gray-600">
                                    Edit payment details for{' '}
                                    {selectedPayment.referenceNumber}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Amount
                                        </label>
                                        <Input
                                            type="number"
                                            defaultValue={
                                                selectedPayment.amount
                                            }
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">
                                            Status
                                        </label>
                                        <select className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg">
                                            <option
                                                value="completed"
                                                selected={
                                                    selectedPayment.status ===
                                                    'completed'
                                                }
                                            >
                                                Completed
                                            </option>
                                            <option
                                                value="pending"
                                                selected={
                                                    selectedPayment.status ===
                                                    'pending'
                                                }
                                            >
                                                Pending
                                            </option>
                                            <option
                                                value="failed"
                                                selected={
                                                    selectedPayment.status ===
                                                    'failed'
                                                }
                                            >
                                                Failed
                                            </option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Description
                                    </label>
                                    <textarea
                                        className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg"
                                        rows={3}
                                        defaultValue={
                                            selectedPayment.description
                                        }
                                    />
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={handleCloseModals}
                                    >
                                        Cancel
                                    </Button>
                                    <Button onClick={handleCloseModals}>
                                        Save Changes
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Create Payment Modal */}
                <Dialog
                    open={isCreateModalOpen}
                    onOpenChange={setIsCreateModalOpen}
                >
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Process New Payment</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="text-sm text-gray-600">
                                Enter payment details to process a new
                                transaction
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Vendor ID
                                    </label>
                                    <Input
                                        placeholder="e.g., V023"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Payment Type
                                    </label>
                                    <select className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg">
                                        <option value="rental">Rental</option>
                                        <option value="water_billing">
                                            Water Billing
                                        </option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Amount (₱)
                                    </label>
                                    <Input
                                        type="number"
                                        placeholder="0.00"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Payment Method
                                    </label>
                                    <select className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg">
                                        <option value="cash">Cash</option>
                                        <option value="gcash">GCash</option>
                                        <option value="bank_transfer">
                                            Bank Transfer
                                        </option>
                                        <option value="check">Check</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Stall Number
                                    </label>
                                    <Input
                                        placeholder="e.g., B-15"
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">
                                        Payment Date
                                    </label>
                                    <Input type="date" className="mt-1" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">
                                    Description
                                </label>
                                <textarea
                                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg"
                                    rows={3}
                                    placeholder="Enter payment description..."
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button
                                    variant="outline"
                                    onClick={handleCloseModals}
                                >
                                    Cancel
                                </Button>
                                <Button onClick={handleCloseModals}>
                                    Process Payment
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AppSidebarLayout>
    );
}
