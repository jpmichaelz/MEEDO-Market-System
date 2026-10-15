import { Head, Link, usePage } from '@inertiajs/react';
import { QrCode, Receipt } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import QuickScanModal from './Dialogs/QuickScanModal';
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
    const page = usePage<{
        payments: Payment[];
        totalCompleted: number;
    }>();

    const payments = page.props.payments || [];
    const [isQuickScanOpen, setIsQuickScanOpen] = useState(false);

    // Global keyboard shortcut: Alt + Q to open Quick Scanner
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.altKey && (e.key === 'q' || e.key === 'Q')) {
                e.preventDefault();
                setIsQuickScanOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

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

    const handleQuickScanVendorFound = (vendorIdentifier: string | number) => {
        const cleanId = String(vendorIdentifier).trim().toLowerCase();
        const match = payments.find(
            (p) =>
                String(p.vendorId).toLowerCase() === cleanId ||
                p.vendorName.toLowerCase().includes(cleanId) ||
                (p.stallNumber && p.stallNumber.toLowerCase() === cleanId),
        );

        if (match) {
            setFilters((prev) => ({
                ...prev,
                search: match.vendorName,
            }));
            toast.success(
                `Found: ${match.vendorName} (Stall #${match.stallNumber || 'N/A'})`,
            );
        } else {
            setFilters((prev) => ({
                ...prev,
                search: String(vendorIdentifier),
            }));
            toast.info(`Filtering records for: ${vendorIdentifier}`);
        }
    };

    // Client-side filtering for search across all recorded payments
    const searchFilteredPayments = payments.filter((payment) => {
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
    const statusFiltered = searchFilteredPayments.filter((payment) => {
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
            if (filters.paymentStatus === 'advance') {
                return (
                    payment.isAdvance === true ||
                    payment.status === 'advance' ||
                    payment.paymentTransactionType === 'advance_payment'
                );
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
        <div className="w-full space-y-2 sm:space-y-2.5">
            <Head title="Payment Transactions" />
            {/* Main unified container – clearly elevated from background with depth */}
            <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                {/* Seamless header bar */}
                <div className="border-b border-blue-500/20 dark:border-blue-400/20 bg-gradient-to-r from-blue-50/70 via-blue-50/40 to-indigo-50/60 dark:from-blue-950/40 dark:via-blue-900/10 dark:to-indigo-950/30 px-3.5 sm:px-4 py-3 sm:py-3.5 transition-colors duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div>
                            <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100">
                                Payment Transactions Terminal
                            </h1>
                            <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                Track, verify, and reconcile vendor payments
                                with Accountable Form 51 issuance.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/rcc/record-payment"
                                className="inline-flex items-center justify-center h-8.5 px-3.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer gap-1.5"
                            >
                                <Receipt className="w-4 h-4" />
                                <span>Record Payment</span>
                            </Link>
                            <Button
                                type="button"
                                onClick={() => setIsQuickScanOpen(true)}
                                className="h-8.5 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-gray-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-gray-700 shadow-2xs transition-colors cursor-pointer gap-1.5"
                            >
                                <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                <span>Quick Scan</span>
                                <kbd className="hidden sm:inline-block text-[10px] bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded font-mono border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                                    Alt+Q
                                </kbd>
                            </Button>
                            <Link
                                href="/rcc/payment-transaction/scan-qr"
                                className="inline-flex items-center justify-center h-8.5 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-gray-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-gray-700 shadow-2xs transition-colors"
                                title="Open Fullscreen Mobile Scanner"
                            >
                                <span>Full Scanner</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Sub-header info bar */}
                <div className="bg-slate-50/60 dark:bg-[#121620]/60 px-3 sm:px-4 py-2 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 transition-colors">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Payment Records Ledger
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                            {sortedPayments.length} records
                        </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        Total Settled Collections:{' '}
                        <span className="font-bold text-slate-900 dark:text-white font-mono">
                            ₱
                            {Number(
                                page.props.totalCompleted || 0,
                            ).toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </span>
                    </div>
                </div>

                <PaymentTransactionFilter
                    filters={filters}
                    onFilterChange={updateFilter}
                />

                {/* Payment Transactions Read-Only List & Table */}
                <div className="px-3 sm:px-4 pb-4">
                    <PaymentTransactionList
                        payments={sortedPayments}
                        onPaymentVoided={() => {
                            // Reload page data cleanly on void without full refresh
                            window.location.reload();
                        }}
                    />
                </div>
            </div>

            {/* In-Terminal Quick Scanner Modal (Alt + Q) */}
            <QuickScanModal
                isOpen={isQuickScanOpen}
                onClose={() => setIsQuickScanOpen(false)}
                onVendorFound={handleQuickScanVendorFound}
            />
        </div>
    );
}

PaymentTransactionIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default PaymentTransactionIndex;
