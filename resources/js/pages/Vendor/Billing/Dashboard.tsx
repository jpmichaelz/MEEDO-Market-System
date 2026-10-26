import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle,
    Clock,
    Eye,
    History,
    Receipt,
    Sparkles,
    XCircle,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { normalizePaymentStatus } from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentQrPassModal from '../components/dashboard/PaymentQrPassModal';
import PaymentHistoryStats from '../PaymentHistory/PaymentHistoryStats';
import PaymentHistoryTable from '../PaymentHistory/PaymentHistoryTable';
import type { ActiveStall } from '../PaymentHistory/types';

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
    active_rentals?: ActiveRental[];
    active_stalls?: ActiveStall[];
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
        summary = { current_balance: 0, overdue_bills_count: 0, total_paid: 0 },
        recent_bills = [],
        recent_payments = [],
        active_rental,
        active_stalls = [],
        auth,
    } = usePage<DashboardProps>().props;

    // Default to 'payment-history' tab as requested, or read from query parameter if provided
    const getInitialTab = (): 'payment-history' | 'bills' => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const tab = params.get('tab');
            if (tab === 'bills') return 'bills';
        }
        return 'payment-history';
    };

    const [activeTab, setActiveTab] = useState<'payment-history' | 'bills'>(
        getInitialTab,
    );
    const [qrModalOpen, setQrModalOpen] = useState(false);

    // Payment History Filters & Handlers
    const [stallSearch, setStallSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const handleSelectStall = (stall: ActiveStall) => {
        router.visit(`/vendor/payment-history/${stall.rental_id}`);
    };

    const statusOptions = [
        {
            value: 'advance',
            label: 'Paid in Advance',
            icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
            color: 'indigo' as const,
        },
        {
            value: 'completed',
            label: 'Full Paid',
            icon: <CheckCircle className="w-4 h-4" />,
            color: 'green' as const,
        },
        {
            value: 'partial',
            label: 'Partial Pay',
            icon: <Clock className="w-4 h-4" />,
            color: 'yellow' as const,
        },
        {
            value: 'overdue',
            label: 'Overdue',
            icon: <XCircle className="w-4 h-4" />,
            color: 'red' as const,
        },
        {
            value: 'pending',
            label: 'Pending',
            icon: <AlertCircle className="w-4 h-4" />,
            color: 'yellow' as const,
        },
    ];

    const filteredStalls = useMemo(() => {
        return (active_stalls || []).filter((stall) => {
            const matchesSearch =
                !stallSearch ||
                stall.stall.stall_number
                    .toLowerCase()
                    .includes(stallSearch.toLowerCase()) ||
                (stall.stall.establishment?.name
                    ? stall.stall.establishment.name
                          .toLowerCase()
                          .includes(stallSearch.toLowerCase())
                    : false) ||
                (stall.stall.section?.section_name
                    ?.toLowerCase()
                    .includes(stallSearch.toLowerCase()) ??
                    false);

            const effectiveStatus =
                stall.is_advance || stall.isAdvance
                    ? 'advance'
                    : stall.payment_status;
            const normalizedStallStatus =
                normalizePaymentStatus(effectiveStatus);
            const matchesStatus =
                !statusFilter || normalizedStallStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [active_stalls, stallSearch, statusFilter]);

    const user = auth.user;
    const stallNumber = active_rental?.stall?.stall_number;
    const establishmentName = active_rental?.stall?.establishment?.name;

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

    return (
        <>
            <Head title="Bills & Payments" />
            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-4 sm:space-y-6">
                    {/* Container 1: Header Workspace (Tabs + Banner + Summary Metrics) */}
                    <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-3.5 sm:p-5 space-y-4 transition-colors duration-300">
                        {/* Tab Switcher - Client-side Instant Switching */}
                        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-zinc-800 pb-3">
                            <button
                                type="button"
                                onClick={() => setActiveTab('payment-history')}
                                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer active:scale-95 ${
                                    activeTab === 'payment-history'
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-400'
                                }`}
                            >
                                <History className="w-4 h-4" />
                                <span>Payment Records & Receipts</span>
                                {(active_stalls || []).length > 0 && (
                                    <span
                                        className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                            activeTab === 'payment-history'
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                                        }`}
                                    >
                                        {(active_stalls || []).length}
                                    </span>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('bills')}
                                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer active:scale-95 ${
                                    activeTab === 'bills'
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-400'
                                }`}
                            >
                                <Receipt className="w-4 h-4" />
                                <span>Monthly Rent Bills</span>
                                {summary.overdue_bills_count > 0 && (
                                    <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white animate-pulse">
                                        {summary.overdue_bills_count} Overdue
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* TAB 1: Payment History (DEFAULT) */}
                        {activeTab === 'payment-history' && (
                            <div>
                                {/* Payment History Header Banner - Original Design */}
                                <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4 shadow-sm sm:shadow-[0_2px_8px_rgba(59,130,246,0.12)]">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        <div>
                                            <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100">
                                                Payment Records & Receipts
                                            </h1>
                                            <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                                Select an active rented stall to
                                                view its official receipts and
                                                payment records.
                                            </p>
                                        </div>
                                        <span className="px-2.5 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold shadow-xs w-fit sm:w-auto text-center">
                                            {(active_stalls || []).length}{' '}
                                            Active Rental
                                            {(active_stalls || []).length === 1
                                                ? ''
                                                : 's'}
                                        </span>
                                    </div>
                                </div>

                                {/* Top KPI Metrics Strip - Original Design */}
                                <PaymentHistoryStats
                                    active_stalls={active_stalls || []}
                                />
                            </div>
                        )}

                        {/* TAB 2: Bills & Overview - Original Design */}
                        {activeTab === 'bills' && (
                            <div>
                                {/* Bills Dashboard Header Banner - Original Design */}
                                <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-3 sm:p-4 mb-4 shadow-sm sm:shadow-[0_2px_8px_rgba(59,130,246,0.12)]">
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        <div>
                                            <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                                <Receipt className="w-5 h-5" />{' '}
                                                Bills & Payments Dashboard
                                            </h1>
                                            <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                                Manage your monthly rent bills,
                                                review payment history, and
                                                generate your payment pass.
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
                                    <div
                                        className={`relative ${summary.current_balance > 0 ? 'bg-amber-100/60 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-800/80' : 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-300/90 dark:border-emerald-800/80'} p-3.5 sm:p-4 rounded-xl border shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between`}
                                    >
                                        <div
                                            className={`absolute top-0 left-0 right-0 h-1 ${summary.current_balance > 0 ? 'bg-amber-500' : 'bg-emerald-500'} rounded-t-xl`}
                                        />
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${summary.current_balance > 0 ? 'text-amber-950 dark:text-amber-200' : 'text-emerald-950 dark:text-emerald-200'} truncate`}
                                            >
                                                Outstanding Rent Balance
                                            </span>
                                            <div
                                                className={`p-1 sm:p-1.5 rounded-lg ${summary.current_balance > 0 ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50' : 'bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60'} shadow-2xs shrink-0`}
                                            >
                                                <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-baseline justify-between gap-1">
                                            <h2
                                                className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${summary.current_balance > 0 ? 'text-amber-950 dark:text-amber-300' : 'text-emerald-950 dark:text-emerald-300'}`}
                                            >
                                                {formatCurrency(
                                                    summary.current_balance,
                                                )}
                                            </h2>
                                        </div>
                                        <p
                                            className={`text-[11px] mt-2 flex items-center gap-1.5 font-medium ${summary.current_balance > 0 ? 'text-amber-800 dark:text-amber-400' : 'text-emerald-800 dark:text-emerald-400'}`}
                                        >
                                            {summary.current_balance > 0 ? (
                                                <>
                                                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />{' '}
                                                    Pay before due dates to
                                                    avoid penalties.
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />{' '}
                                                    Your account is fully paid!
                                                </>
                                            )}
                                        </p>
                                    </div>

                                    {/* Overdue Bills */}
                                    <div
                                        className={`relative ${summary.overdue_bills_count > 0 ? 'bg-rose-100/60 dark:bg-rose-950/40 border-rose-300/90 dark:border-rose-900/70' : 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-300/90 dark:border-emerald-800/80'} p-3.5 sm:p-4 rounded-xl border shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between`}
                                    >
                                        <div
                                            className={`absolute top-0 left-0 right-0 h-1 ${summary.overdue_bills_count > 0 ? 'bg-rose-500' : 'bg-emerald-500'} rounded-t-xl`}
                                        />
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${summary.overdue_bills_count > 0 ? 'text-rose-950 dark:text-rose-200' : 'text-emerald-950 dark:text-emerald-200'} truncate`}
                                            >
                                                Overdue Rent Invoices
                                            </span>
                                            <div
                                                className={`p-1 sm:p-1.5 rounded-lg ${summary.overdue_bills_count > 0 ? 'bg-rose-200/80 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300/70 dark:border-rose-900/50' : 'bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60'} shadow-2xs shrink-0`}
                                            >
                                                <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-baseline justify-between gap-1">
                                            <h2
                                                className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${summary.overdue_bills_count > 0 ? 'text-rose-950 dark:text-white' : 'text-emerald-950 dark:text-white'}`}
                                            >
                                                {summary.overdue_bills_count}
                                            </h2>
                                        </div>
                                        <p
                                            className={`text-[11px] mt-2 flex items-center gap-1.5 font-medium ${summary.overdue_bills_count > 0 ? 'text-rose-800 dark:text-rose-400' : 'text-emerald-800 dark:text-emerald-400'}`}
                                        >
                                            {summary.overdue_bills_count > 0 ? (
                                                <>
                                                    <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />{' '}
                                                    Overdue bills accrue daily
                                                    interest.
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />{' '}
                                                    No overdue bills. Excellent!
                                                </>
                                            )}
                                        </p>
                                    </div>

                                    {/* Total Paid */}
                                    <div className="relative bg-emerald-100/60 dark:bg-emerald-950/40 p-3.5 sm:p-4 rounded-xl border border-emerald-300/90 dark:border-emerald-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between">
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl" />
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                                                Total Amount Settled
                                            </span>
                                            <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                                                <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-baseline justify-between gap-1">
                                            <h2 className="text-xl sm:text-2xl font-black font-mono text-emerald-950 dark:text-white tracking-tight">
                                                {formatCurrency(
                                                    summary.total_paid,
                                                )}
                                            </h2>
                                        </div>
                                        <p className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-2 flex items-center gap-1.5 font-medium">
                                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />{' '}
                                            Total payments made over all active
                                            leases.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {activeTab === 'payment-history' && (
                        <PaymentHistoryTable
                            active_stalls={active_stalls || []}
                            filteredStalls={filteredStalls}
                            stallSearch={stallSearch}
                            setStallSearch={setStallSearch}
                            statusFilter={statusFilter}
                            setStatusFilter={setStatusFilter}
                            statusOptions={statusOptions}
                            onSelectStall={handleSelectStall}
                        />
                    )}

                    {/* Tables Section for Bills */}
                    {activeTab === 'bills' && (
                        <div className="w-full space-y-4">
                            {/* Recent Bills Table */}
                            <div className="bg-slate-50 dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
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
                                    <>
                                        {/* Mobile Card View (< md screens) */}
                                        <div className="block md:hidden space-y-3">
                                            {recent_bills.map((bill) => {
                                                const periodText =
                                                    bill.billing_period_start &&
                                                    bill.billing_period_end &&
                                                    formatDate(
                                                        bill.billing_period_start,
                                                    ) !== '—'
                                                        ? `${formatDate(bill.billing_period_start)} - ${formatDate(bill.billing_period_end)}`
                                                        : bill.due_date
                                                          ? `Due ${formatDate(bill.due_date)}`
                                                          : 'Monthly Rent';

                                                return (
                                                    <div
                                                        key={bill.bill_id}
                                                        className="p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 shadow-xs space-y-2.5"
                                                    >
                                                        <div className="flex items-start justify-between gap-2">
                                                            <div className="min-w-0">
                                                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                                                                    Billing
                                                                    Period
                                                                </span>
                                                                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                                                    {periodText}
                                                                </span>
                                                            </div>
                                                            <div className="shrink-0">
                                                                {getStatusBadge(
                                                                    bill.status,
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs">
                                                            <div>
                                                                <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">
                                                                    Due Date
                                                                </span>
                                                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                                                    {formatDate(
                                                                        bill.due_date,
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <div className="text-right">
                                                                <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">
                                                                    Amount
                                                                </span>
                                                                <span className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                                                                    {formatCurrency(
                                                                        bill.amount ??
                                                                            (
                                                                                bill as any
                                                                            )
                                                                                .amount_due,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
                                                            <Link
                                                                href={`/vendor/billing/bills/${bill.bill_id}`}
                                                                className="block w-full"
                                                            >
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="w-full h-8 text-xs font-semibold justify-center gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50 dark:border-blue-900/50 dark:text-blue-400 dark:hover:bg-blue-950/40 cursor-pointer active:scale-95 transition-all"
                                                                >
                                                                    <Eye className="w-3.5 h-3.5" />
                                                                    <span>
                                                                        View
                                                                        Bill
                                                                        Details
                                                                    </span>
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Desktop Table (>= md screens) */}
                                        <div className="hidden md:block overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Period
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Due Date
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Amount
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Status
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2 text-right"
                                                        >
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
                                                                    {bill.billing_period_start &&
                                                                    bill.billing_period_end &&
                                                                    formatDate(
                                                                        bill.billing_period_start,
                                                                    ) !== '—'
                                                                        ? `${formatDate(bill.billing_period_start)} - ${formatDate(bill.billing_period_end)}`
                                                                        : bill.due_date
                                                                          ? `Due ${formatDate(bill.due_date)}`
                                                                          : 'Monthly Rent'}
                                                                </td>
                                                                <td className="py-2.5 text-slate-600 dark:text-slate-400">
                                                                    {formatDate(
                                                                        bill.due_date,
                                                                    )}
                                                                </td>
                                                                <td className="py-2.5 font-semibold text-slate-850 dark:text-white">
                                                                    {formatCurrency(
                                                                        bill.amount ??
                                                                            (
                                                                                bill as any
                                                                            )
                                                                                .amount_due,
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
                                                                            aria-label={`View bill #${bill.bill_id} details`}
                                                                            title="View Bill Details"
                                                                            className="h-7 w-7 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer transition-all duration-200 active:scale-95"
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
                                    </>
                                ) : (
                                    <p className="text-xs text-slate-500 text-center py-6">
                                        No recent rent bills found.
                                    </p>
                                )}
                            </div>

                            {/* Recent Payments Table */}
                            <div className="bg-slate-50 dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                        Recent Payments
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTab('payment-history')
                                        }
                                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                                    >
                                        View Full History
                                    </button>
                                </div>

                                {recent_payments.length > 0 ? (
                                    <>
                                        {/* Mobile Card View (< md screens) */}
                                        <div className="block md:hidden space-y-2.5">
                                            {recent_payments.map((payment) => (
                                                <div
                                                    key={payment.payment_id}
                                                    className="p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900/60 shadow-xs flex items-center justify-between gap-3"
                                                >
                                                    <div className="min-w-0 space-y-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                                                {formatDate(
                                                                    payment.payment_date,
                                                                )}
                                                            </span>
                                                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 capitalize">
                                                                {payment.payment_method.replace(
                                                                    /_/g,
                                                                    ' ',
                                                                )}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                                                            Ref:{' '}
                                                            {payment.reference_number ||
                                                                'N/A'}
                                                        </p>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                                            Amount
                                                        </span>
                                                        <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                                                            +{' '}
                                                            {formatCurrency(
                                                                payment.amount,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Desktop Table (>= md screens) */}
                                        <div className="hidden md:block overflow-x-auto">
                                            <table className="w-full text-left border-collapse">
                                                <thead>
                                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Date
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Reference
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2"
                                                        >
                                                            Method
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="pb-2 text-right"
                                                        >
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
                                    </>
                                ) : (
                                    <p className="text-xs text-slate-500 text-center py-6">
                                        No payments recorded yet.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* QR Pass Redesigned Modal */}
            <PaymentQrPassModal
                open={qrModalOpen}
                onOpenChange={setQrModalOpen}
                vendor={
                    user?.vendor
                        ? {
                              first_name: user.first_name,
                              last_name: user.last_name,
                              qr_code: user.vendor.qr_code,
                          }
                        : undefined
                }
                statusDetails={{
                    rental_id: active_rental?.rental_id,
                    stall_number: stallNumber,
                    establishment_name: establishmentName,
                }}
                qrCodeUrl={
                    active_rental?.rental_id
                        ? `/storage/qrcodes/stall_rental_${active_rental.rental_id}.svg`
                        : undefined
                }
                userFirstName={user?.first_name}
            />
        </>
    );
}

const breadcrumbs = [{ title: 'Bills & Payments', href: '/vendor/billing' }];

BillingDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default BillingDashboard;
