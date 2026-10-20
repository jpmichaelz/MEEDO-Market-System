import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    FileText,
    Receipt,
} from 'lucide-react';
import { route } from 'ziggy-js';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { VendorRentBillsPageProps } from './type';

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'paid':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    <CheckCircle2 className="h-3 w-3" />
                    PAID
                </span>
            );
        case 'overdue':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                    <AlertCircle className="h-3 w-3" />
                    OVERDUE
                </span>
            );
        case 'partial':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                    <Clock className="h-3 w-3" />
                    PARTIAL
                </span>
            );
        default:
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
                    PENDING
                </span>
            );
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
            title: `${vendor.first_name} ${vendor.last_name}`,
            href: '#',
        },
    ];

    const allPayments = (vendor.stallRentals || [])
        .flatMap((r) => r.rentalPayments || [])
        .sort(
            (a, b) =>
                new Date(b.payment_date).getTime() -
                new Date(a.payment_date).getTime(),
        );

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head
                title={`${vendor.first_name} ${vendor.last_name} - Rent Bills`}
            />
            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Top Unified Container: Header + Summary Metric Cards */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50 dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header bar */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2 sm:py-2.5 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Link
                                            href={route(
                                                'market-supervisor.manage-vendors.index',
                                            )}
                                            className="h-7 w-7 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:border-blue-300 transition-colors shadow-2xs"
                                            title="Back to Manage Vendors"
                                        >
                                            <ArrowLeft className="w-4 h-4" />
                                        </Link>

                                        <div className="h-6 w-6 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                            <Receipt className="w-3.5 h-3.5" />
                                        </div>

                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                            {vendor.first_name}{' '}
                                            {vendor.last_name} — Rent Bills
                                        </h1>

                                        {active_rental?.stall && (
                                            <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300">
                                                Stall{' '}
                                                {
                                                    active_rental.stall
                                                        .stall_number
                                                }{' '}
                                                (
                                                {
                                                    active_rental.stall.section
                                                        .section_name
                                                }
                                                )
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                                        Monitor monthly rental invoices, overdue
                                        balance liabilities, and verified
                                        payment history records.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* KPI Summary Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 bg-slate-50 dark:bg-[#161B26]">
                            {/* Current Balance */}
                            <div className="group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 border-rose-400/90 dark:border-rose-600 bg-rose-100/90 dark:bg-rose-950/70 shadow-2xs">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-rose-950 dark:text-rose-100 truncate">
                                        Current Balance
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-rose-800 dark:text-rose-200 bg-slate-50/90 dark:bg-rose-900/80 shrink-0">
                                        <DollarSign className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-rose-950 dark:text-rose-100">
                                        ₱
                                        {summary.current_balance.toLocaleString(
                                            undefined,
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            },
                                        )}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100 bg-slate-50/90 dark:bg-slate-900/80 shadow-2xs">
                                        Outstanding
                                    </span>
                                </div>
                            </div>

                            {/* Overdue Bills */}
                            <div className="group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 border-amber-400/90 dark:border-amber-600 bg-amber-100/90 dark:bg-amber-950/70 shadow-2xs">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-amber-950 dark:text-amber-100 truncate">
                                        Overdue Bills
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-amber-800 dark:text-amber-200 bg-slate-50/90 dark:bg-amber-900/80 shrink-0">
                                        <AlertCircle className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-amber-950 dark:text-amber-100">
                                        {summary.overdue_bills_count}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100 bg-slate-50/90 dark:bg-slate-900/80 shadow-2xs">
                                        {summary.overdue_bills_count > 0
                                            ? 'Requires attention'
                                            : 'Up to date'}
                                    </span>
                                </div>
                            </div>

                            {/* Total Paid */}
                            <div className="group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 border-emerald-400/90 dark:border-emerald-600 bg-emerald-100/90 dark:bg-emerald-950/70 shadow-2xs">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-emerald-950 dark:text-emerald-100 truncate">
                                        Total Paid
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-emerald-800 dark:text-emerald-200 bg-slate-50/90 dark:bg-emerald-900/80 shrink-0">
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-emerald-950 dark:text-emerald-100">
                                        ₱
                                        {summary.total_paid.toLocaleString(
                                            undefined,
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            },
                                        )}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 bg-slate-50/90 dark:bg-slate-900/80 shadow-2xs">
                                        Settled
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Rental Bills Table Workspace */}
                    {active_rental && (
                        <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50 dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                            <div className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2.5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="h-5 w-5 rounded bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                        <FileText className="w-3 h-3" />
                                    </div>
                                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                                        Rental Invoices
                                    </h2>
                                </div>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                    {active_rental.rentalBills?.length || 0}{' '}
                                    Bills Total
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                        <tr>
                                            <th scope="col" className="px-3.5 py-2.5">
                                                Bill Number
                                            </th>
                                            <th scope="col" className="px-3.5 py-2.5">
                                                Billing Month
                                            </th>
                                            <th scope="col" className="px-3.5 py-2.5">
                                                Due Date
                                            </th>
                                            <th scope="col" className="px-3.5 py-2.5 text-right">
                                                Amount Due
                                            </th>
                                            <th scope="col" className="px-3.5 py-2.5 text-right">
                                                Amount Paid
                                            </th>
                                            <th scope="col" className="px-3.5 py-2.5 text-right">
                                                Remaining
                                            </th>
                                            <th scope="col" className="px-3.5 py-2.5 text-center">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                        {active_rental.rentalBills &&
                                        active_rental.rentalBills.length > 0 ? (
                                            active_rental.rentalBills.map(
                                                (bill) => {
                                                    const remaining =
                                                        bill.amount_due -
                                                        bill.amount_paid;
                                                    return (
                                                        <tr
                                                            key={bill.bill_id}
                                                            className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                                                        >
                                                            <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-slate-100 font-mono">
                                                                {
                                                                    bill.bill_number
                                                                }
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300">
                                                                {new Date(
                                                                    bill.billing_month,
                                                                ).toLocaleDateString(
                                                                    undefined,
                                                                    {
                                                                        year: 'numeric',
                                                                        month: 'short',
                                                                    },
                                                                )}
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400">
                                                                {new Date(
                                                                    bill.due_date,
                                                                ).toLocaleDateString()}
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900 dark:text-slate-100">
                                                                ₱
                                                                {bill.amount_due.toFixed(
                                                                    2,
                                                                )}
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-right font-medium text-emerald-600 dark:text-emerald-400">
                                                                ₱
                                                                {bill.amount_paid.toFixed(
                                                                    2,
                                                                )}
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-right font-bold text-rose-600 dark:text-rose-400">
                                                                ₱
                                                                {remaining.toFixed(
                                                                    2,
                                                                )}
                                                            </td>
                                                            <td className="px-3.5 py-2.5 text-center">
                                                                {getStatusBadge(
                                                                    bill.status,
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                },
                                            )
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="text-center py-8 text-slate-500 dark:text-slate-400"
                                                >
                                                    No rental bills recorded for
                                                    this vendor yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Payment History Workspace */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-slate-50 dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        <div className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2.5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="h-5 w-5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                    <CreditCard className="w-3 h-3" />
                                </div>
                                <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                                    Verified Payment Transactions
                                </h2>
                            </div>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                                {allPayments.length} Payments Recorded
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                                <thead className="bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                    <tr>
                                        <th scope="col" className="px-3.5 py-2.5">
                                            Payment Date
                                        </th>
                                        <th scope="col" className="px-3.5 py-2.5 text-right">
                                            Amount
                                        </th>
                                        <th scope="col" className="px-3.5 py-2.5">
                                            Recorded By
                                        </th>
                                        <th scope="col" className="px-3.5 py-2.5">Notes</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {allPayments.length > 0 ? (
                                        allPayments.map((payment) => (
                                            <tr
                                                key={payment.payment_id}
                                                className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                                            >
                                                <td className="px-3.5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                                                    {new Date(
                                                        payment.payment_date,
                                                    ).toLocaleDateString()}
                                                </td>
                                                <td className="px-3.5 py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
                                                    ₱
                                                    {payment.amount.toLocaleString(
                                                        undefined,
                                                        {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        },
                                                    )}
                                                </td>
                                                <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                                                    {payment.recordedBy
                                                        ?.username || 'System'}
                                                </td>
                                                <td className="px-3.5 py-2.5 text-slate-500 dark:text-slate-400 italic">
                                                    {payment.notes || '—'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="text-center py-8 text-slate-500 dark:text-slate-400"
                                            >
                                                No payment transactions logged
                                                for this vendor yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
