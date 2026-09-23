import { Link, usePage } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import type { Payment, PaymentFilters } from './payment_types';
import PaymentTransactionFilter from './PaymentTransactionFilter';
import PaymentTransactionList from './PaymentTransactionList';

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

function PaymentTransactionIndex() {
    const page = usePage<{ payments: Payment[]; totalCompleted: number }>();
    const [payments, setPayments] = useState<Payment[]>(
        page.props.payments || [],
    );

    useEffect(() => {
        if (page.props.payments) {
            setPayments(page.props.payments);
        }
    }, [page.props.payments]);

    const handleOptimisticPayment = (newOrUpdatedRecord: Payment) => {
        setPayments((prev) => {
            // If replacing a pending security deposit placeholder row:
            if (
                newOrUpdatedRecord.paymentTransactionType === 'security_deposit'
            ) {
                const depIndex = prev.findIndex(
                    (p) =>
                        p.isPendingSecurityDeposit &&
                        (p.id === newOrUpdatedRecord.id ||
                            p.paymentRowId === `dep-${newOrUpdatedRecord.id}`),
                );
                if (depIndex !== -1) {
                    const next = [...prev];
                    next[depIndex] = {
                        ...newOrUpdatedRecord,
                        isPendingSecurityDeposit: false,
                    };
                    return next;
                }
            }

            // If the exact paymentRowId already exists, update it:
            const existingIndex = prev.findIndex(
                (p) =>
                    p.paymentRowId &&
                    p.paymentRowId === newOrUpdatedRecord.paymentRowId,
            );

            if (existingIndex !== -1) {
                const next = [...prev];
                next[existingIndex] = {
                    ...next[existingIndex],
                    ...newOrUpdatedRecord,
                };
                return next;
            }

            // Otherwise, prepend as a new separate payment transaction record at the top
            return [newOrUpdatedRecord, ...prev];
        });
    };

    const pendingDepositsCount = useMemo(
        () => payments.filter((p) => p.isPendingSecurityDeposit).length,
        [payments],
    );
    const [filters, setFilters] = useState<PaymentFilters>({
        search: '',
        alphabeticalSort: '',
        dateSort: '',
        paymentStatus: '',
        paymentCategory: '',
    });
    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    // Client-side filtering for search
    const filteredPayments = payments.filter((payment) => {
        if (!filters.search) return true;

        const searchLower = filters.search.toLowerCase();
        const vendorName = payment.vendorName.toLowerCase();
        const vendorEmail = payment.vendorEmail.toLowerCase();
        const stallNumber = (payment.stallNumber || '').toLowerCase();
        const establishment =
            'establishment' in payment
                ? (
                      payment as Payment & { establishment?: string }
                  ).establishment?.toLowerCase() || ''
                : '';
        const orNumber = (payment.orNumber || '').toLowerCase();

        return (
            vendorName.includes(searchLower) ||
            vendorEmail.includes(searchLower) ||
            stallNumber.includes(searchLower) ||
            establishment.includes(searchLower) ||
            orNumber.includes(searchLower)
        );
    });

    // Apply payment status filter
    const statusFiltered = filteredPayments.filter((payment) => {
        if (filters.paymentStatus) {
            if (filters.paymentStatus === 'action_required') {
                return !!payment.isPendingSecurityDeposit;
            }
            if (filters.paymentStatus === 'partial') {
                return payment.status === 'partial';
            }
            if (filters.paymentStatus === 'paid') {
                return payment.status === 'completed';
            }
            if (filters.paymentStatus === 'unpaid') {
                return (
                    payment.status === 'pending' &&
                    !payment.isPendingSecurityDeposit
                );
            }
            if (filters.paymentStatus === 'overdue') {
                return payment.status === 'overdue';
            }
            if (filters.paymentStatus === 'voided') {
                return payment.isVoided === true || payment.status === 'voided';
            }
            return payment.status === filters.paymentStatus;
        }
        return true;
    });

    // Apply payment category filter (Security Deposit / Advance Payment / Monthly Rental / Voided)
    const categoryFiltered = statusFiltered.filter((payment) => {
        if (!filters.paymentCategory) return true;

        if (filters.paymentCategory === 'voided') {
            return payment.isVoided === true || payment.status === 'voided';
        }

        return payment.paymentTransactionType === filters.paymentCategory;
    });

    // Apply sorting
    const sortedPayments = [...categoryFiltered].sort((a, b) => {
        // Alphabetical sorting
        if (filters.alphabeticalSort) {
            const nameA = a.vendorName.toLowerCase();
            const nameB = b.vendorName.toLowerCase();
            return filters.alphabeticalSort === 'asc'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }

        // Date sorting
        if (filters.dateSort) {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return filters.dateSort === 'asc' ? dateA - dateB : dateB - dateA;
        }

        return 0;
    });

    return (
        <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
            <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                {/* Main unified container – clearly elevated from background with depth */}
                <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                    {/* Full-width header inside container */}
                    <div className="bg-gradient-to-r from-blue-50/90 via-blue-50 to-indigo-50/80 dark:from-blue-950/40 dark:via-blue-900/20 dark:to-indigo-950/30 border border-blue-200/80 dark:border-blue-800/40 rounded-xl p-3.5 sm:p-4 mb-3 sm:mb-4 shadow-xs">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100">
                                    Payment Transactions
                                </h1>
                                <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                    Track, verify, and reconcile vendor payments
                                    securely.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                                <Link
                                    href="/rcc/payment-transaction/scan-qr"
                                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors w-fit"
                                >
                                    Scan Vendor QR
                                </Link>
                            </div>
                        </div>
                    </div>
                    {/* Action Required Banner for Pending Security Deposits */}
                    {pendingDepositsCount > 0 && (
                        <div className="mb-3 sm:mb-4 rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/30 p-2.5 sm:p-3 shadow-2xs transition-all duration-200">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="p-1.5 sm:p-2 rounded-lg bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0">
                                        <AlertTriangle className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                                                Action Required: Pending
                                                Security Deposits
                                            </h3>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-amber-600 text-white shadow-2xs">
                                                {pendingDepositsCount}{' '}
                                                {pendingDepositsCount === 1
                                                    ? 'New Tenancy'
                                                    : 'New Tenancies'}
                                            </span>
                                        </div>
                                        <p className="text-[11px] sm:text-xs text-amber-900/80 dark:text-amber-300/90 mt-0.5">
                                            Newly approved vendors must pay
                                            their 1-month advance security
                                            deposit within 5 days to activate
                                            stall access.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        updateFilter(
                                            'paymentStatus',
                                            filters.paymentStatus ===
                                                'action_required'
                                                ? ''
                                                : 'action_required',
                                        )
                                    }
                                    className={`inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 shadow-2xs ${
                                        filters.paymentStatus ===
                                        'action_required'
                                            ? 'bg-amber-700 text-white hover:bg-amber-800'
                                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                                    }`}
                                >
                                    {filters.paymentStatus === 'action_required'
                                        ? 'Show All Transactions'
                                        : 'Filter Action Required'}
                                </button>
                            </div>
                        </div>
                    )}

                    <PaymentTransactionFilter
                        filters={filters}
                        onFilterChange={updateFilter}
                    />

                    {/* Payment Transactions Table */}
                    <PaymentTransactionList
                        payments={sortedPayments}
                        onOptimisticPaymentRecorded={handleOptimisticPayment}
                    />
                </div>
            </div>
        </div>
    );
}

PaymentTransactionIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default PaymentTransactionIndex;
