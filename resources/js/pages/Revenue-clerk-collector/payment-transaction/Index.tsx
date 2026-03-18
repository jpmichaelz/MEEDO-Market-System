import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { PhilippinePeso, Search } from 'lucide-react';
import { useState } from 'react';
import PaymentTransactionList from './PaymentTransactionList';

// Define Payment interface to match the component's expectations
interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    paymentDate: string;
    description?: string;
    stallNumber?: string;
    billingPeriod?: string;
    createdAt: string;
}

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

export default function PaymentTransactionIndex() {
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const handleViewPayment = (payment: Payment) => {
        setSelectedPayment(payment);
        setIsViewModalOpen(true);
    };

    const handleEditPayment = (payment: Payment) => {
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
                            className="inline-flex items-center gap-3 px-8 py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors cursor-pointer"
                        >
                            {/* Single Icon */}
                            <PhilippinePeso size={22} strokeWidth={2.5} />

                            <span>Process Payment</span>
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
                <PaymentTransactionList
                    payments={payments}
                    onView={handleViewPayment}
                    onEdit={handleEditPayment}
                />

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
                                            variant="outline"
                                            className="px-2.5 py-0.5 rounded-full"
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
