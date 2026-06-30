import { usePage } from '@inertiajs/react';
import { route } from 'ziggy-js';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { VendorRentBillsPageProps } from './type';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'paid':
            return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
        case 'overdue':
            return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
        case 'partial':
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        default:
            return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    }
};

export default function VendorRentBills() {
    const page = usePage<VendorRentBillsPageProps>();
    const { vendor, summary, active_rental } = page.props;

    const breadcrumbs = [
        {
            title: 'Manage Vendors',
            href: route('market-supervisor.manage-vendors.index'),
        },
        {
            title: `${vendor.first_name} ${vendor.last_name} - Rent Bills`,
            href: '#',
        },
    ];

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] p-4 md:p-6">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                                {vendor.first_name} {vendor.last_name} - Rent
                                Bills
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-1">
                                View rental bills and payment history
                            </p>
                        </div>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Current Balance
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                                    ₱{summary.current_balance.toFixed(2)}
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Overdue Bills
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                    {summary.overdue_bills_count}
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    Total Paid
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                    ₱{summary.total_paid.toFixed(2)}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Bills Table */}
                    {active_rental && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Rental Bills</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Bill Number</TableHead>
                                            <TableHead>Billing Month</TableHead>
                                            <TableHead>Due Date</TableHead>
                                            <TableHead>Amount Due</TableHead>
                                            <TableHead>Amount Paid</TableHead>
                                            <TableHead>Remaining</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {active_rental.rentalBills.length >
                                        0 ? (
                                            active_rental.rentalBills.map(
                                                (bill) => (
                                                    <TableRow
                                                        key={bill.bill_id}
                                                    >
                                                        <TableCell className="font-medium">
                                                            {bill.bill_number}
                                                        </TableCell>
                                                        <TableCell>
                                                            {new Date(
                                                                bill.billing_month,
                                                            ).toLocaleDateString()}
                                                        </TableCell>
                                                        <TableCell>
                                                            {new Date(
                                                                bill.due_date,
                                                            ).toLocaleDateString()}
                                                        </TableCell>
                                                        <TableCell>
                                                            ₱
                                                            {bill.amount_due.toFixed(
                                                                2,
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            ₱
                                                            {bill.amount_paid.toFixed(
                                                                2,
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            ₱
                                                            {(
                                                                bill.amount_due -
                                                                bill.amount_paid
                                                            ).toFixed(2)}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge
                                                                className={getStatusColor(
                                                                    bill.status,
                                                                )}
                                                            >
                                                                {bill.status.toUpperCase()}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                ),
                                            )
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={7}
                                                    className="text-center py-8 text-slate-500"
                                                >
                                                    No bills found for this
                                                    vendor
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* Payment History */}
                    {vendor.stallRentals.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Payment History</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Recorded By</TableHead>
                                            <TableHead>Notes</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {vendor.stallRentals
                                            .flatMap((r) => r.rentalPayments)
                                            .sort(
                                                (a, b) =>
                                                    new Date(
                                                        b.payment_date,
                                                    ).getTime() -
                                                    new Date(
                                                        a.payment_date,
                                                    ).getTime(),
                                            ).length > 0 ? (
                                            vendor.stallRentals
                                                .flatMap(
                                                    (r) => r.rentalPayments,
                                                )
                                                .sort(
                                                    (a, b) =>
                                                        new Date(
                                                            b.payment_date,
                                                        ).getTime() -
                                                        new Date(
                                                            a.payment_date,
                                                        ).getTime(),
                                                )
                                                .map((payment) => (
                                                    <TableRow
                                                        key={payment.payment_id}
                                                    >
                                                        <TableCell>
                                                            {new Date(
                                                                payment.payment_date,
                                                            ).toLocaleDateString()}
                                                        </TableCell>
                                                        <TableCell className="font-medium text-green-600">
                                                            ₱
                                                            {payment.amount.toFixed(
                                                                2,
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {payment.recordedBy
                                                                ?.username ||
                                                                'System'}
                                                        </TableCell>
                                                        <TableCell>
                                                            {payment.notes ||
                                                                '-'}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={4}
                                                    className="text-center py-8 text-slate-500"
                                                >
                                                    No payments recorded yet
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AppSidebarLayout>
    );
}
