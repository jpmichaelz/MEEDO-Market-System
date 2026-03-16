import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    AlertTriangle,
    Calendar,
    CheckCircle,
    Clock,
    DollarSign,
    Eye,
    FileText,
    Mail,
    PhilippinePeso,
    Phone,
    User,
} from 'lucide-react';
import { useState } from 'react';
import type { Payment } from './payment_types';
import { formatCurrency, getPaymentStatusDisplay } from './utils';

export const samplePayments: Payment[] = [
    {
        id: 1,
        reference_number: 'PAY-2024-001',
        vendor_id: 1,
        vendor: {
            first_name: 'Juan',
            last_name: 'Santos',
            email: 'juan.santos@email.com',
            contact_number: '09123456789',
        },
        description: 'Monthly stall rental - Public Market A-12',
        amount: 3500.0,
        payment_method: 'cash',
        payment_type: 'rental',
        status: 'completed',
        paid_at: '2024-01-15T10:30:00Z',
        created_at: '2024-01-15T09:00:00Z',
    },
    {
        id: 2,
        reference_number: 'PAY-2024-002',
        vendor_id: 2,
        vendor: {
            first_name: 'Maria',
            last_name: 'Reyes',
            email: 'maria.reyes@email.com',
            contact_number: '09123456790',
        },
        description: 'Monthly stall rental - Public Gymnasium B-08',
        amount: 2800.0,
        payment_method: 'gcash',
        payment_type: 'rental',
        status: 'pending',
        paid_at: null,
        created_at: '2024-01-16T14:20:00Z',
    },
    {
        id: 3,
        reference_number: 'PAY-2024-003',
        vendor_id: 3,
        vendor: {
            first_name: 'Carlos',
            last_name: 'Mendoza',
            email: 'carlos.mendoza@email.com',
            contact_number: '09123456791',
        },
        description: 'Water billing - Bus Terminal C-15',
        amount: 450.5,
        payment_method: 'bank_transfer',
        payment_type: 'water_bill',
        status: 'overdue',
        paid_at: null,
        created_at: '2024-01-14T16:45:00Z',
    },
    {
        id: 4,
        reference_number: 'PAY-2024-004',
        vendor_id: 4,
        vendor: {
            first_name: 'Elena',
            last_name: 'Cruz',
            email: 'elena.cruz@email.com',
            contact_number: '09123456792',
        },
        description: 'Monthly stall rental - Public Market A-03',
        amount: 3200.0,
        payment_method: 'cash',
        payment_type: 'rental',
        status: 'completed',
        paid_at: '2024-01-17T11:15:00Z',
        created_at: '2024-01-17T10:00:00Z',
    },
    {
        id: 5,
        reference_number: 'PAY-2024-005',
        vendor_id: 5,
        vendor: {
            first_name: 'Roberto',
            last_name: 'Tan',
            email: 'roberto.tan@email.com',
            contact_number: '09123456793',
        },
        description: 'Water billing - Bus Terminal D-22',
        amount: 2900.0,
        payment_method: 'check',
        payment_type: 'water_bill',
        status: 'completed',
        paid_at: '2024-01-13T13:20:00Z',
        created_at: '2024-01-12T10:45:00Z',
    },
    {
        id: 6,
        reference_number: 'PAY-2024-006',
        vendor_id: 6,
        vendor: {
            first_name: 'Linda',
            last_name: 'Martinez',
            email: 'linda.martinez@email.com',
            contact_number: '09123456794',
        },
        description: 'Monthly stall rental - Public Gymnasium B-11',
        amount: 2750.0,
        payment_method: 'cash',
        payment_type: 'rental',
        status: 'pending',
        paid_at: null,
        created_at: '2024-01-10T09:30:00Z',
    },
    {
        id: 7,
        reference_number: 'PAY-2024-007',
        vendor_id: 7,
        vendor: {
            first_name: 'Antonio',
            last_name: 'Garcia',
            email: 'antonio.garcia@email.com',
            contact_number: '09123456795',
        },
        description: 'Monthly stall rental - Public Market C-07',
        amount: 3800.0,
        payment_method: 'gcash',
        payment_type: 'rental',
        status: 'completed',
        paid_at: '2024-01-18T08:45:00Z',
        created_at: '2024-01-18T08:00:00Z',
    },
    {
        id: 8,
        reference_number: 'PAY-2024-008',
        vendor_id: 8,
        vendor: {
            first_name: 'Rosa',
            last_name: 'Flores',
            email: 'rosa.flores@email.com',
            contact_number: '09123456796',
        },
        description: 'Water billing - Public Market A-18',
        amount: 3100.0,
        payment_method: 'bank_transfer',
        payment_type: 'water_bill',
        status: 'pending',
        paid_at: null,
        created_at: '2024-01-19T14:15:00Z',
    },
    {
        id: 9,
        reference_number: 'PAY-2024-009',
        vendor_id: 9,
        vendor: {
            first_name: 'Felipe',
            last_name: 'Del Rosario',
            email: 'felipe.delrosario@email.com',
            contact_number: '09123456797',
        },
        description: 'Monthly stall rental - Public Market E-05',
        amount: 4200.0,
        payment_method: 'cash',
        payment_type: 'rental',
        status: 'completed',
        paid_at: '2024-01-20T10:00:00Z',
        created_at: '2024-01-20T09:15:00Z',
    },
    {
        id: 10,
        reference_number: 'PAY-2024-010',
        vendor_id: 10,
        vendor: {
            first_name: 'Carmen',
            last_name: 'Santiago',
            email: 'carmen.santiago@email.com',
            contact_number: '09123456798',
        },
        description: 'Water billing - Public Gymnasium F-12',
        amount: 2600.0,
        payment_method: 'gcash',
        payment_type: 'water_bill',
        status: 'completed',
        paid_at: '2024-01-21T11:30:00Z',
        created_at: '2024-01-21T11:00:00Z',
    },
];

interface PaymentTableListProps {
    payments: Payment[];
    loading: boolean;
    handleViewPayment: (payment: Payment) => void;
    handleMarkAsCompleted: (payment: Payment, checked: boolean) => void;
    handleRefundPayment: (payment: Payment) => void;
    handleDeletePayment: (payment: Payment, event?: React.MouseEvent) => void;
}

export default function PaymentTableList({
    payments = samplePayments,
    loading = false,
    handleViewPayment,
    handleMarkAsCompleted,
    handleRefundPayment,
    handleDeletePayment,
}: PaymentTableListProps) {
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );
    return (
        <>
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <Table className="w-full">
                        <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50 sticky top-0 z-10">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="min-w-[180px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Vendor Name
                                </TableHead>
                                <TableHead className="min-w-[150px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Reference Number
                                </TableHead>
                                <TableHead className="min-w-[120px] text-[10px]  text-center uppercase tracking-wider font-semibold py-2 px-3">
                                    Amount
                                </TableHead>
                                <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Type
                                </TableHead>
                                <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Status
                                </TableHead>
                                <TableHead className="text-center pr-3 min-w-[120px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-32 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-6 opacity-60">
                                            <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full mb-2">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600 dark:border-emerald-400"></div>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                Loading...
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : payments.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-32 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-6 opacity-60">
                                            <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full mb-2">
                                                <div className="text-slate-400 dark:text-slate-600 text-2xl">
                                                    💳
                                                </div>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                No payments found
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
                                        className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                    >
                                        <TableCell className="py-2 px-3">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-[8px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                        {
                                                            payment.vendor
                                                                ?.first_name?.[0]
                                                        }
                                                        {
                                                            payment.vendor
                                                                ?.last_name?.[0]
                                                        }
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight">
                                                    {payment.vendor?.first_name}{' '}
                                                    {payment.vendor?.last_name}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3">
                                            <div className="flex items-center gap-1">
                                                <span className="text-xs text-slate-900 dark:text-slate-100 font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                                                    #{payment.reference_number}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <PhilippinePeso className="h-3 w-3 text-slate-400" />
                                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                    {formatCurrency(
                                                        payment.amount,
                                                        'PHP',
                                                    )}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <span className="text-xs text-slate-900 dark:text-slate-100 capitalize">
                                                    {payment.payment_type ===
                                                    'rental'
                                                        ? 'Rental'
                                                        : 'Water Bill'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                {payment.status ===
                                                'completed' ? (
                                                    <>
                                                        <CheckCircle className="h-3 w-3 text-emerald-500" />
                                                        <span className="text-xs font-medium text-emerald-600">
                                                            {getPaymentStatusDisplay(
                                                                payment.status,
                                                            )}
                                                        </span>
                                                    </>
                                                ) : payment.status ===
                                                  'pending' ? (
                                                    <>
                                                        <Clock className="h-3 w-3 text-amber-500" />
                                                        <span className="text-xs font-medium text-amber-600">
                                                            {getPaymentStatusDisplay(
                                                                payment.status,
                                                            )}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <AlertTriangle className="h-3 w-3 text-red-500" />
                                                        <span className="text-xs font-medium text-red-600">
                                                            {getPaymentStatusDisplay(
                                                                payment.status,
                                                            )}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center pr-3">
                                            <div className="flex items-center justify-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                    onClick={() =>
                                                        setSelectedPayment(
                                                            payment,
                                                        )
                                                    }
                                                >
                                                    <Eye className="h-3 w-3" />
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

            {/* Payment Details Dialog */}
            <Dialog
                open={!!selectedPayment}
                onOpenChange={(open) => !open && setSelectedPayment(null)}
            >
                <DialogContent className="!w-[50vw] !max-w-[1200px] !h-[88vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                    <DialogHeader className="px-4 py-2.5 bg-gradient-to-r from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-md flex items-center justify-center shadow-sm">
                                <DollarSign size={14} className="text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                    Payment Details
                                </DialogTitle>
                                <div className="flex items-center gap-2.5 text-[10px] text-slate-500 mt-0.5">
                                    <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                        #{selectedPayment?.id}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FileText size={10} />{' '}
                                        {selectedPayment?.payment_type ===
                                        'rental'
                                            ? 'Rental'
                                            : 'Water Bill'}{' '}
                                        Payment
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                            <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-full px-2.5 py-1">
                                <div className="w-2 h-2 rounded-full bg-blue-500" />
                            </div>
                            <span className="font-medium">
                                Payment Overview
                            </span>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-3">
                        <div className="h-full flex flex-col overflow-y-auto">
                            {/* Payment Details Grid */}
                            <div className="grid grid-cols-3 gap-2 text-[11px]">
                                {/* Vendor Name */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <User className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Vendor Name
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {
                                                selectedPayment?.vendor
                                                    ?.first_name
                                            }{' '}
                                            {selectedPayment?.vendor?.last_name}
                                        </p>
                                    </div>
                                </div>

                                {/* Reference Number */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <FileText className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Reference Number
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            #{selectedPayment?.reference_number}
                                        </p>
                                    </div>
                                </div>

                                {/* Amount */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50">
                                    <PhilippinePeso className="w-4 h-4 text-green-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Amount
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {selectedPayment?.amount
                                                ? formatCurrency(
                                                      selectedPayment.amount,
                                                      'PHP',
                                                  )
                                                : '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Type */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                    <DollarSign className="w-4 h-4 text-purple-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Payment Type
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {selectedPayment?.payment_type ===
                                            'rental'
                                                ? 'Rental Payment'
                                                : 'Water Bill'}
                                        </p>
                                    </div>
                                </div>

                                {/* Payment Method */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <DollarSign className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Payment Method
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1 capitalize">
                                            {selectedPayment?.payment_method ||
                                                '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50">
                                    {selectedPayment?.status === 'completed' ? (
                                        <CheckCircle className="w-4 h-4 text-green-600 mt-1" />
                                    ) : selectedPayment?.status ===
                                      'pending' ? (
                                        <Clock className="w-4 h-4 text-amber-600 mt-1" />
                                    ) : (
                                        <AlertTriangle className="w-4 h-4 text-red-600 mt-1" />
                                    )}
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Payment Status
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {selectedPayment &&
                                                getPaymentStatusDisplay(
                                                    selectedPayment.status,
                                                )}
                                        </p>
                                    </div>
                                </div>

                                {/* Contact */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <Phone className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Contact Number
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {selectedPayment?.vendor
                                                ?.contact_number || '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-50">
                                    <Mail className="w-4 h-4 text-blue-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Email Address
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {selectedPayment?.vendor?.email ||
                                                '—'}
                                        </p>
                                    </div>
                                </div>

                                {/* Created Date */}
                                <div className="flex items-start gap-3 p-3 rounded-lg bg-purple-50">
                                    <Calendar className="w-4 h-4 text-purple-600 mt-1" />
                                    <div>
                                        <p className="text-[9px] text-gray-500 uppercase tracking-wide">
                                            Created Date
                                        </p>
                                        <p className="font-semibold text-gray-800 text-[10px] mt-1">
                                            {selectedPayment?.created_at
                                                ? new Date(
                                                      selectedPayment.created_at,
                                                  ).toLocaleDateString()
                                                : '—'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Description - Full Width */}
                            <div className="mt-4 flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
                                <FileText className="w-5 h-5 text-amber-600 mt-1" />
                                <div className="flex-1">
                                    <p className="text-[9px] text-gray-500 uppercase tracking-wide mb-2">
                                        Payment Description
                                    </p>
                                    <p className="text-[10px] text-gray-800">
                                        {selectedPayment?.description ||
                                            'No description available'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="px-4 py-2.5 bg-gradient-to-r from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-t border-slate-200 dark:border-slate-700 flex-shrink-0 flex justify-end">
                        <Button
                            onClick={() => setSelectedPayment(null)}
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] px-3 py-1.5"
                        >
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
