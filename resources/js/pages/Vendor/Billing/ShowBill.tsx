import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Calendar, CheckCircle, Clock, CreditCard, Download, FileText, Printer, Receipt, ShieldCheck, User, XCircle } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

interface RecordedBy {
    first_name: string;
    last_name: string;
}

interface RentalPayment {
    payment_id: number;
    amount: string | number;
    payment_date: string;
    payment_method: string;
    reference_number: string | null;
    recorded_by?: RecordedBy | null;
}

interface Bill {
    bill_id: number;
    billing_period_start: string;
    billing_period_end: string;
    amount: string | number;
    due_date: string;
    status: 'paid' | 'unpaid' | 'overdue';
    rental: {
        rental_id: number;
        stall?: {
            stall_number: string;
            rental_fee: string | number;
            section?: {
                section_name: string;
            };
            establishment?: {
                name: string;
            };
        };
    };
    rental_payments: RentalPayment[];
}

interface ShowBillProps {
    bill: Bill;
    auth: {
        user: {
            first_name: string;
            last_name: string;
            email: string;
        };
    };
    [key: string]: unknown;
}

function ShowBill() {
    const { bill, auth } = usePage<ShowBillProps>().props;

    const tenantName = `${auth.user.first_name} ${auth.user.last_name}`;
    const tenantEmail = auth.user.email;
    const stall = bill.rental?.stall;

    const billAmount = Number(bill.amount ?? (bill as any).amount_due ?? 0);

    const formatCurrency = (amount?: number | string | null) => {
        const num = Number(amount);
        if (isNaN(num)) return '₱0.00';
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(num);
    };

    const formatDate = (dateString?: string | null) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '—';
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Calculate total payments applied to this bill
    const totalPayments = (bill.rental_payments || []).reduce(
        (sum, p) => sum + Number(p.amount),
        0
    );

    // Calculate remaining balance
    const remainingBalance = Math.max(0, billAmount - totalPayments);

    const getStatusBadge = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'paid') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-250 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-400">
                    <CheckCircle className="w-3.5 h-3.5" /> Fully Paid
                </span>
            );
        }
        if (s === 'overdue') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 border border-rose-250 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-400">
                    <XCircle className="w-3.5 h-3.5 animate-pulse" /> Overdue
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 border border-amber-250 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400">
                <Clock className="w-3.5 h-3.5" /> Unpaid
            </span>
        );
    };

    const handlePrintInvoice = () => {
        window.print();
    };

    return (
        <>
            <Head title={`Bill Invoice #${bill.bill_id}`} />
            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300 print:bg-white print:p-0">
                <div className="mx-auto max-w-[1000px] space-y-2 sm:space-y-2.5">
                    {/* Header Controls (Hidden on print) */}
                    <div className="flex justify-between items-center bg-white dark:bg-[#161B26] p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] print:hidden">
                        <div className="flex items-center gap-2">
                            <Link href="/vendor/billing/bills">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Back to bills list"
                                    title="Back to bills list"
                                    className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </Button>
                            </Link>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Back to Bills List
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                onClick={handlePrintInvoice}
                                variant="outline"
                                className="h-8.5 text-xs font-semibold border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-750 dark:text-slate-250 rounded-lg cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5 mr-1.5" /> Print Invoice
                            </Button>
                        </div>
                    </div>

                    {/* Main Invoice Sheet */}
                    <div className="bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] space-y-6 relative overflow-hidden print:border-none print:shadow-none print:p-0">
                        {/* Decorative Sidebar (Hidden on print) */}
                        <div className="absolute top-0 left-0 w-2 h-full bg-blue-600 print:hidden" />

                        {/* Invoice Header */}
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                            <div className="space-y-1">
                                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                    Local Government Unit (LGU)
                                </div>
                                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-850 dark:text-white uppercase">
                                    Meedo Public Market
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Municipal Gym Compound, Market Administration Office
                                </p>
                            </div>
                            <div className="sm:text-right space-y-1">
                                <div className="inline-block">{getStatusBadge(bill.status)}</div>
                                <h3 className="text-base font-black text-slate-850 dark:text-white mt-2">
                                    INVOICE #{bill.bill_id}
                                </h3>
                                <p className="text-[11px] text-slate-500">
                                    Generated: {formatDate(bill.billing_period_start)}
                                </p>
                            </div>
                        </div>

                        {/* Tenant and Stall Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                            {/* Tenant details */}
                            <div className="space-y-2">
                                <h4 className="font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px]">
                                    Tenant / Vendor Details
                                </h4>
                                <div className="space-y-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-150 dark:border-slate-800/80 p-3.5 rounded-xl">
                                    <p className="font-bold text-slate-850 dark:text-white text-sm">
                                        {tenantName}
                                    </p>
                                    <p className="text-slate-500 font-medium">{tenantEmail}</p>
                                    <p className="text-slate-500">Registered Stall Tenant</p>
                                </div>
                            </div>

                            {/* Stall details */}
                            <div className="space-y-2">
                                <h4 className="font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px]">
                                    Leased Stall Details
                                </h4>
                                <div className="space-y-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-150 dark:border-slate-800/80 p-3.5 rounded-xl">
                                    <p className="font-bold text-slate-850 dark:text-white text-sm">
                                        Stall #{stall?.stall_number || '—'}
                                    </p>
                                    <p className="text-slate-500 font-medium">
                                        Section: {stall?.section?.section_name || 'N/A'}
                                    </p>
                                    <p className="text-slate-500">
                                        Location: {stall?.establishment?.name || 'Main Public Market'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Billing Period Details Banner */}
                        <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40 rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between text-xs text-blue-900 dark:text-blue-200">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                                <div>
                                    <span className="font-semibold text-slate-500 block text-[10px] uppercase">Billing Period</span>
                                    <span className="font-bold">
                                        {bill.billing_period_start && bill.billing_period_end && formatDate(bill.billing_period_start) !== '—' && formatDate(bill.billing_period_end) !== '—'
                                            ? `${formatDate(bill.billing_period_start)} — ${formatDate(bill.billing_period_end)}`
                                            : bill.due_date
                                              ? `Due ${formatDate(bill.due_date)}`
                                              : 'Monthly Rent'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                                <div>
                                    <span className="font-semibold text-slate-500 block text-[10px] uppercase">Payment Due Date</span>
                                    <span className="font-bold text-rose-600 dark:text-rose-400">
                                        {formatDate(bill.due_date)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Invoice Items Table */}
                        <div className="space-y-2">
                            <h4 className="font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px]">
                                Invoice Breakdown
                            </h4>
                            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                            <th scope="col" className="p-3">Description</th>
                                            <th scope="col" className="p-3 text-right">Rent Cycle</th>
                                            <th scope="col" className="p-3 text-right">Amount Due</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                                            <td className="p-3">
                                                <div className="font-bold">Monthly Stall Rent Fee</div>
                                                <div className="text-[11px] text-slate-500 mt-0.5">
                                                    Base lease rent for Stall #{stall?.stall_number}
                                                </div>
                                            </td>
                                            <td className="p-3 text-right font-medium">Monthly</td>
                                            <td className="p-3 text-right font-semibold text-slate-900 dark:text-white">
                                                {formatCurrency(billAmount)}
                                            </td>
                                        </tr>
                                        {/* Financial Summary Lines */}
                                        <tr className="bg-slate-50/50 dark:bg-slate-900/10 text-slate-550 dark:text-slate-400 font-medium">
                                            <td colSpan={2} className="p-3 text-right">
                                                Total Invoice Cost
                                            </td>
                                            <td className="p-3 text-right font-semibold text-slate-850 dark:text-white">
                                                {formatCurrency(billAmount)}
                                            </td>
                                        </tr>
                                        <tr className="bg-emerald-50/30 dark:bg-emerald-950/10 text-emerald-700 dark:text-emerald-400 font-medium">
                                            <td colSpan={2} className="p-3 text-right">
                                                Total Payments Applied
                                            </td>
                                            <td className="p-3 text-right font-bold">
                                                - {formatCurrency(totalPayments)}
                                            </td>
                                        </tr>
                                        <tr className="bg-slate-50 dark:bg-slate-900 font-bold border-t border-slate-250 dark:border-slate-800 text-slate-900 dark:text-white">
                                            <td colSpan={2} className="p-3 text-right uppercase tracking-wider text-[10px]">
                                                Outstanding Balance Due
                                            </td>
                                            <td className="p-3 text-right text-sm font-black">
                                                {formatCurrency(remainingBalance)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Payments Applied List */}
                        <div className="space-y-3 pt-2">
                            <h4 className="font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px]">
                                Payments Applied to this Invoice
                            </h4>
                            {bill.rental_payments && bill.rental_payments.length > 0 ? (
                                <div className="space-y-2.5">
                                    {bill.rental_payments.map((payment) => (
                                        <div
                                            key={payment.payment_id}
                                            className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/60 dark:bg-slate-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="p-2 bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0 mt-0.5">
                                                    <ShieldCheck className="w-4 h-4" />
                                                </div>
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-bold text-slate-850 dark:text-white">
                                                            {formatCurrency(payment.amount)} Received
                                                        </span>
                                                        <span className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-400 capitalize">
                                                            {payment.payment_method.replace(/_/g, ' ')}
                                                        </span>
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 space-x-3">
                                                        <span>Ref: <strong className="font-mono text-slate-700 dark:text-slate-350">{payment.reference_number || 'N/A'}</strong></span>
                                                        <span>Date: <strong>{formatDate(payment.payment_date)}</strong></span>
                                                    </div>
                                                </div>
                                            </div>

                                            {payment.recorded_by && (
                                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 sm:border-l sm:border-slate-200 sm:dark:border-slate-800 sm:pl-4 mt-1 sm:mt-0">
                                                    <User className="w-3.5 h-3.5 text-slate-400" />
                                                    <span>
                                                        Recorded by: <strong>{payment.recorded_by.first_name} {payment.recorded_by.last_name}</strong>
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-slate-250 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 p-5 text-center text-xs text-slate-500">
                                    No payments have been applied to this invoice yet. Present your QR Pass to a Municipal Clerk to record a payment.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

const breadcrumbs = [
    { title: 'Bills & Payments', href: '/vendor/billing' },
    { title: 'Rental Bills', href: '/vendor/billing/bills' },
    { title: 'Invoice Details', href: '#' },
];

ShowBill.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default ShowBill;
