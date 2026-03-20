import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
    CheckCircle,
    Clock,
    Eye,
    PhilippinePeso,
} from 'lucide-react';
import { useState } from 'react';
import type { Payment } from './payment_types';
import { formatCurrency, getPaymentStatusDisplay } from './utils';
import ViewModal from './View';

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
                                                    className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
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
            <ViewModal
                selectedPayment={selectedPayment}
                setSelectedPayment={setSelectedPayment}
            />
        </>
    );
}
