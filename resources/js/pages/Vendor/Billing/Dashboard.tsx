import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    Download,
    Eye,
    QrCode,
    Receipt,
    X,
    XCircle,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

interface Bill {
    bill_id: number;
    billing_period_start: string;
    billing_period_end: string;
    amount: string | number;
    due_date: string;
    status: 'paid' | 'unpaid' | 'overdue';
}

interface Payment {
    payment_id: number;
    amount: string | number;
    payment_date: string;
    payment_method: string;
    reference_number: string | null;
}

interface ActiveRental {
    rental_id: number;
    stall?: {
        stall_number: string;
        establishment?: {
            name: string;
        };
    };
}

interface DashboardProps {
    summary: {
        current_balance: number;
        overdue_bills_count: number;
        total_paid: number;
    };
    recent_bills: Bill[];
    recent_payments: Payment[];
    active_rental: ActiveRental | null;
    auth: {
        user: {
            first_name: string;
            last_name: string;
            vendor?: {
                qr_code?: string;
            };
        };
    };
    [key: string]: unknown;
}

function BillingDashboard() {
    const {
        summary,
        recent_bills = [],
        recent_payments = [],
        active_rental,
        auth,
    } = usePage<DashboardProps>().props;
    const [qrModalOpen, setQrModalOpen] = useState(false);

    const user = auth.user;
    const fullName = `${user.first_name} ${user.last_name}`;
    const qrFileName = user.vendor?.qr_code;
    const qrCodeUrl = qrFileName ? `/storage/qrcodes/${qrFileName}` : null;
    const stallNumber = active_rental?.stall?.stall_number;
    const establishmentName = active_rental?.stall?.establishment?.name;

    const formatCurrency = (amount: number | string) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(Number(amount));
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const getStatusBadge = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'paid') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-400">
                    <CheckCircle className="w-3 h-3" /> Paid
                </span>
            );
        }
        if (s === 'overdue') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-400">
                    <XCircle className="w-3 h-3 animate-pulse" /> Overdue
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400">
                <Clock className="w-3 h-3" /> Unpaid
            </span>
        );
    };

    const handleDownloadQr = () => {
        if (!qrCodeUrl) return;
        const link = document.createElement('a');
        link.href = qrCodeUrl;
        link.download = `vendor-${user.first_name.toLowerCase()}-qr-pass.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('QR Code download started.');
    };

    return (
        <>
            <Head title="Billing & Payments Dashboard" />
            <div className="p-4 sm:p-2 md:p-2.5 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px] space-y-3 sm:space-y-4">
                    {/* Page Header */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-xs p-3 sm:p-4 transition-colors duration-300">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-3 sm:p-4 mb-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                        <Receipt className="w-5 h-5" /> Bills &
                                        Payments Dashboard
                                    </h1>
                                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                        Manage your monthly rent bills, review
                                        payment history, and generate your
                                        payment pass.
                                    </p>
                                </div>
                                {stallNumber && (
                                    <span className="px-2.5 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold shadow-xs w-fit">
                                        Stall #{stallNumber} (
                                        {establishmentName || 'Market'})
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Summary Metrics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
                            {/* Current Unpaid Balance */}
                            <div className="bg-white dark:bg-[#161B26] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                        Outstanding Rent Balance
                                    </span>
                                    <h2
                                        className={`text-xl sm:text-2xl font-black mt-1 ${summary.current_balance > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-850 dark:text-white'}`}
                                    >
                                        {formatCurrency(
                                            summary.current_balance,
                                        )}
                                    </h2>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                                    {summary.current_balance > 0 ? (
                                        <>
                                            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />{' '}
                                            Pay before due dates to avoid
                                            penalties.
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />{' '}
                                            Your account is fully paid!
                                        </>
                                    )}
                                </p>
                            </div>

                            {/* Overdue Bills */}
                            <div className="bg-white dark:bg-[#161B26] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                        Overdue Rent Invoices
                                    </span>
                                    <h2
                                        className={`text-xl sm:text-2xl font-black mt-1 ${summary.overdue_bills_count > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-850 dark:text-white'}`}
                                    >
                                        {summary.overdue_bills_count}
                                    </h2>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                                    {summary.overdue_bills_count > 0 ? (
                                        <>
                                            <XCircle className="w-3.5 h-3.5 text-rose-500" />{' '}
                                            Overdue bills accrue daily interest.
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />{' '}
                                            No overdue bills. Excellent!
                                        </>
                                    )}
                                </p>
                            </div>

                            {/* Total Paid */}
                            <div className="bg-white dark:bg-[#161B26] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                        Total Amount Settled
                                    </span>
                                    <h2 className="text-xl sm:text-2xl font-black mt-1 text-emerald-600 dark:text-emerald-400">
                                        {formatCurrency(summary.total_paid)}
                                    </h2>
                                </div>
                                <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1.5">
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />{' '}
                                    Total payments made over all active leases.
                                </p>
                            </div>
                        </div>

                        {/* Split Section: QR Pass Widget + Tables */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {/* Left Column: QR Pass Widget */}
                            <div className="lg:col-span-1 bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between text-center space-y-4">
                                <div className="space-y-2">
                                    <div className="mx-auto w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center">
                                        <QrCode className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                            Digital Payment QR Pass
                                        </h3>
                                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                                            Present this QR pass to the Revenue
                                            Collector/Clerk in the Municipal
                                            Office to instantly process rent
                                            payments.
                                        </p>
                                    </div>
                                </div>

                                {qrCodeUrl ? (
                                    <div className="space-y-3">
                                        <div className="border border-slate-200 dark:border-slate-700 bg-white p-3 rounded-lg w-fit mx-auto shadow-sm">
                                            <img
                                                src={qrCodeUrl}
                                                alt="Vendor QR Pass"
                                                className="w-32 h-32 object-contain"
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                onClick={() =>
                                                    setQrModalOpen(true)
                                                }
                                                className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg h-8.5 cursor-pointer shadow-xs transition-colors"
                                            >
                                                Expand Pass
                                            </Button>
                                            <Button
                                                onClick={handleDownloadQr}
                                                variant="outline"
                                                className="border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-750 dark:text-slate-250 text-xs font-semibold h-8.5 rounded-lg w-fit px-3 cursor-pointer"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40 p-4 text-xs text-slate-500">
                                        No QR Code generated yet. Please contact
                                        the Market Administrator.
                                    </div>
                                )}
                            </div>

                            {/* Right Column: Tables */}
                            <div className="lg:col-span-2 space-y-4">
                                {/* Recent Bills Table */}
                                <div className="bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
                                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                            Recent Rent Bills
                                        </h3>
                                        <Link
                                            href="/vendor/billing/bills"
                                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                        >
                                            View All Bills
                                        </Link>
                                    </div>

                                    {recent_bills.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                                        <th className="pb-2">
                                                            Period
                                                        </th>
                                                        <th className="pb-2">
                                                            Due Date
                                                        </th>
                                                        <th className="pb-2">
                                                            Amount
                                                        </th>
                                                        <th className="pb-2">
                                                            Status
                                                        </th>
                                                        <th className="pb-2 text-right">
                                                            Action
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {recent_bills.map(
                                                        (bill) => (
                                                            <tr
                                                                key={
                                                                    bill.bill_id
                                                                }
                                                                className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 text-xs transition-colors"
                                                            >
                                                                <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                                                                    {formatDate(
                                                                        bill.billing_period_start,
                                                                    )}{' '}
                                                                    -{' '}
                                                                    {formatDate(
                                                                        bill.billing_period_end,
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                                                    {formatDate(
                                                                        bill.due_date,
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5 font-semibold text-slate-850 dark:text-white">
                                                                    {formatCurrency(
                                                                        bill.amount,
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5">
                                                                    {getStatusBadge(
                                                                        bill.status,
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5 text-right">
                                                                    <Link
                                                                        href={`/vendor/billing/bills/${bill.bill_id}`}
                                                                    >
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="h-7 w-7 rounded-lg text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer"
                                                                        >
                                                                            <Eye className="w-3.5 h-3.5" />
                                                                        </Button>
                                                                    </Link>
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-500 text-center py-6">
                                            No recent rent bills found.
                                        </p>
                                    )}
                                </div>

                                {/* Recent Payments Table */}
                                <div className="bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
                                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                            Recent Payments
                                        </h3>
                                        <Link
                                            href="/vendor/payment-history"
                                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                        >
                                            View Full History
                                        </Link>
                                    </div>

                                    {recent_payments.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                                        <th className="pb-2">
                                                            Date
                                                        </th>
                                                        <th className="pb-2">
                                                            Reference
                                                        </th>
                                                        <th className="pb-2">
                                                            Method
                                                        </th>
                                                        <th className="pb-2 text-right">
                                                            Amount
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {recent_payments.map(
                                                        (payment) => (
                                                            <tr
                                                                key={
                                                                    payment.payment_id
                                                                }
                                                                className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 text-xs transition-colors"
                                                            >
                                                                <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                                                    {formatDate(
                                                                        payment.payment_date,
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                                                                    {payment.reference_number ||
                                                                        'N/A'}
                                                                </td>
                                                                <td className="py-2.5 text-slate-600 dark:text-slate-400 capitalize">
                                                                    {payment.payment_method.replace(
                                                                        /_/g,
                                                                        ' ',
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5 font-semibold text-emerald-600 dark:text-emerald-400 text-right">
                                                                    +{' '}
                                                                    {formatCurrency(
                                                                        payment.amount,
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-500 text-center py-6">
                                            No payments recorded yet.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* QR Pass Details Dialog */}
            <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
                <DialogContent className="p-5 max-w-sm rounded-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
                    <DialogHeader className="flex flex-row justify-between items-center pb-2">
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                            Payment QR Pass
                        </DialogTitle>
                        <Button
                            onClick={() => setQrModalOpen(false)}
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full border border-slate-200 dark:border-slate-800 cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </DialogHeader>
                    {qrCodeUrl && (
                        <div className="flex flex-col items-center py-4 space-y-4">
                            <div className="border border-slate-250 dark:border-slate-700 bg-white p-4 rounded-xl shadow-xs">
                                <img
                                    src={qrCodeUrl}
                                    alt="Vendor QR Pass"
                                    className="w-48 h-48 object-contain"
                                />
                            </div>
                            <div className="text-center space-y-1">
                                <h4 className="text-sm font-bold text-slate-950 dark:text-white">
                                    {fullName}
                                </h4>
                                {stallNumber ? (
                                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                                        Stall #{stallNumber}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        Stall not assigned
                                    </p>
                                )}
                            </div>
                            <Button
                                onClick={handleDownloadQr}
                                className="w-full text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg h-9 shadow-xs cursor-pointer transition-colors"
                            >
                                <Download className="w-3.5 h-3.5 mr-1.5" />{' '}
                                Download Pass
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

const breadcrumbs = [{ title: 'Bills & Payments', href: '/vendor/billing' }];

BillingDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default BillingDashboard;
