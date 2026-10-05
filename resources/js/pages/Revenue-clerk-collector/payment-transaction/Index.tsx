import { Link, usePage } from '@inertiajs/react';
import { AlertTriangle, QrCode, Receipt, Shield } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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

type TerminalTab = 'rentals' | 'deposits';

function PaymentTransactionIndex() {
    const page = usePage<{
        payments: Payment[];
        totalCompleted: number;
        flash?: { recordedPaymentId?: number | string };
        recordedPaymentId?: number | string;
    }>();

    const [payments, setPayments] = useState<Payment[]>(
        page.props.payments || [],
    );
    const [activeTab, setActiveTab] = useState<TerminalTab>('rentals');

    // In-Terminal Quick Scan state
    const [isQuickScanOpen, setIsQuickScanOpen] = useState(false);
    const [targetStallNumber, setTargetStallNumber] = useState<
        string | undefined
    >();
    const [targetRentalId, setTargetRentalId] = useState<number | undefined>();
    const [openPaymentTrigger, setOpenPaymentTrigger] = useState<number>(0);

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

    const monthlyRentalsCount = useMemo(
        () => payments.filter((p) => !p.isPendingSecurityDeposit).length,
        [payments],
    );

    const recordedPaymentId =
        page.props.flash?.recordedPaymentId || page.props.recordedPaymentId;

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

    const handleQuickScanVendorFound = (
        vendorIdentifier: string | number,
        targetStall?: string,
        targetRentalIdVal?: number,
    ) => {
        const cleanId = String(vendorIdentifier).trim().toLowerCase();
        // Look up vendor in loaded payments
        const match = payments.find(
            (p) =>
                String(p.vendorId).toLowerCase() === cleanId ||
                p.vendorName.toLowerCase().includes(cleanId) ||
                (p.stallNumber && p.stallNumber.toLowerCase() === cleanId),
        );

        if (match) {
            // Automatically switch tab if it's a deposit
            if (match.isPendingSecurityDeposit) {
                setActiveTab('deposits');
            } else {
                setActiveTab('rentals');
            }
            // Filter by vendor name so they are right at top
            setFilters((prev) => ({
                ...prev,
                search: match.vendorName,
            }));
            setTargetStallNumber(targetStall || match.stallNumber);
            setTargetRentalId(targetRentalIdVal || Number(match.id));
            setOpenPaymentTrigger(Date.now());
            toast.success(
                `Verified: ${match.vendorName} (Stall #${match.stallNumber || 'N/A'})`,
            );
        } else {
            // If not found in loaded list, set filter search to the identifier so backend/filter shows it
            setFilters((prev) => ({
                ...prev,
                search: String(vendorIdentifier),
            }));
            toast.info(`Searching records for: ${vendorIdentifier}`);
        }
    };

    // Client-side partitioning by active terminal tab
    const tabFilteredPayments = useMemo(() => {
        return payments.filter((p) => {
            if (activeTab === 'deposits') {
                return !!p.isPendingSecurityDeposit;
            }
            return !p.isPendingSecurityDeposit;
        });
    }, [payments, activeTab]);

    // Client-side filtering for search within the active tab
    const searchFilteredPayments = tabFilteredPayments.filter((payment) => {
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
        <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
            <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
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
                                <Button
                                    type="button"
                                    onClick={() => setIsQuickScanOpen(true)}
                                    className="h-8.5 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer gap-1.5"
                                >
                                    <QrCode className="w-4 h-4" />
                                    <span>Quick Scan</span>
                                    <kbd className="hidden sm:inline-block text-[10px] bg-emerald-800/40 px-1 py-0.2 rounded font-mono">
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

                    {/* Dedicated Client-side Terminal Tabs Bar */}
                    <div className="bg-slate-50/60 dark:bg-[#121620]/60 px-3 sm:px-4 py-2 sm:py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 transition-colors">
                        {/* Segmented Control Pills */}
                        <div className="grid grid-cols-2 sm:flex items-center p-1 bg-slate-200/70 dark:bg-slate-900/90 rounded-xl border border-slate-300/60 dark:border-slate-800 gap-1 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={() => setActiveTab('rentals')}
                                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
                                    activeTab === 'rentals'
                                        ? 'bg-blue-600 text-white shadow-xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                                }`}
                            >
                                <Receipt className="w-3.5 h-3.5 shrink-0" />
                                <span className="sm:hidden truncate">Monthly Rent</span>
                                <span className="hidden sm:inline">Monthly Rent Collections</span>
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold shrink-0 ${
                                        activeTab === 'rentals'
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-300/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                    }`}
                                >
                                    {monthlyRentalsCount}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('deposits')}
                                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
                                    activeTab === 'deposits'
                                        ? 'bg-amber-600 text-white shadow-xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
                                }`}
                            >
                                <Shield className="w-3.5 h-3.5 shrink-0" />
                                <span className="sm:hidden truncate">Deposits</span>
                                <span className="hidden sm:inline">Pending Security Deposits</span>
                                {pendingDepositsCount > 0 && (
                                    <span
                                        className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold shrink-0 ${
                                            activeTab === 'deposits'
                                                ? 'bg-white text-amber-800'
                                                : 'bg-amber-600 text-white animate-pulse'
                                        }`}
                                    >
                                        {pendingDepositsCount}
                                    </span>
                                )}
                            </button>
                        </div>

                        {/* Summary indicator on medium/large screens */}
                        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                            <span
                                className={`w-2 h-2 rounded-full ${
                                    activeTab === 'rentals'
                                        ? 'bg-blue-500'
                                        : 'bg-amber-500'
                                }`}
                            />
                            <span>
                                {activeTab === 'rentals'
                                    ? `${monthlyRentalsCount} monthly rental records`
                                    : `${pendingDepositsCount} pending security deposit records`}
                            </span>
                        </div>
                    </div>

                    {/* Action Required Banner for Pending Security Deposits */}
                    {pendingDepositsCount > 0 && activeTab === 'rentals' && (
                        <div className="my-2.5 mx-3 sm:mx-4 rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50/80 dark:bg-amber-950/30 p-2.5 sm:p-3 shadow-2xs transition-all duration-200">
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
                                    onClick={() => setActiveTab('deposits')}
                                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition-all cursor-pointer shrink-0 shadow-2xs"
                                >
                                    Switch to Deposits Tab
                                </button>
                            </div>
                        </div>
                    )}

                    <PaymentTransactionFilter
                        filters={filters}
                        onFilterChange={updateFilter}
                    />

                    {/* Payment Transactions List & Table */}
                    <div className="px-3 sm:px-4 pb-4">
                        <PaymentTransactionList
                            payments={sortedPayments}
                            activeTab={activeTab}
                            recordedPaymentId={
                                recordedPaymentId
                                    ? Number(recordedPaymentId)
                                    : undefined
                            }
                            onOptimisticPaymentRecorded={
                                handleOptimisticPayment
                            }
                            autoOpenFirstOnLoad={Boolean(
                                targetRentalId || targetStallNumber,
                            )}
                            targetStallNumber={targetStallNumber}
                            targetRentalId={targetRentalId}
                            openPaymentTrigger={openPaymentTrigger}
                        />
                    </div>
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
