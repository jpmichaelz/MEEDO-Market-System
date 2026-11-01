import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CreditCard,
    Maximize2,
    QrCode,
    RefreshCw,
    WifiOff,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import { useRecordPaymentFlow } from '@/hooks/useRecordPaymentFlow';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { getMasterlistCache } from '@/services/offlineDb';
import type { BreadcrumbItem } from '@/types';
import PaymentSuccessModal from '../payment-transaction/Dialogs/PaymentSuccessModal';
import ProcessPaymentModal from '../payment-transaction/Dialogs/ProcessPaymentModal';
import ProcessSecurityDepositModal from '../payment-transaction/Dialogs/ProcessSecurityDepositModal';
import QuickScanModal from '../payment-transaction/Dialogs/QuickScanModal';
import type { Payment } from '../payment-transaction/payment_types';
import PendingDeposits from './PendingDeposits';
import VendorDirectory, { type SearchedVendor } from './VendorDirectory';
import VendorSummary from './VendorSummary';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Record Payments',
        href: '/rcc/record-payment',
    },
];

interface RecordPaymentsPageProps {
    pendingDeposits: Payment[];
    pendingDepositsCount: number;
    vendors?: SearchedVendor[];
    flash?: {
        recordedPaymentId?: number | string;
        success?: string;
    };
    recordedPaymentId?: number | string;
    [key: string]: unknown;
}

export default function RecordPaymentsIndex({
    pendingDeposits = [],
    vendors = [],
}: RecordPaymentsPageProps) {
    const page = usePage<RecordPaymentsPageProps>();
    const { isOnline } = useConnectionState();

    const [selectedVendor, setSelectedVendor] = useState<SearchedVendor | null>(
        null,
    );
    const [vendorPayments, setVendorPayments] = useState<Payment[]>([]);
    const [isLoadingVendorPayments, setIsLoadingVendorPayments] =
        useState(false);
    const [hasPendingSecurityDeposit, setHasPendingSecurityDeposit] =
        useState(false);

    const [loadingVendorId, setLoadingVendorId] = useState<number | null>(null);
    // ponytail: short-lived in-memory cache; upgrade to server cache if needed
    const vendorCacheRef = useRef(
        new Map<string, { t: number; p: Promise<any> }>(),
    );

    const loadVendorData = (vendorIdentifier: string | number) => {
        const key = String(vendorIdentifier).trim();
        const hit = vendorCacheRef.current.get(key);
        if (hit && Date.now() - hit.t < 30000) return hit.p;

        const p = (async () => {
            try {
                const res = await fetch(
                    `/rcc/vendors/${encodeURIComponent(key)}/payments`,
                    {
                        headers: { Accept: 'application/json' },
                    },
                );
                if (!res.ok) throw new Error('fetch failed');
                return await res.json();
            } catch (err) {
                // Offline fallback from pre-cached masterlist
                const cached = await getMasterlistCache<any>('masterlist');
                const roster: any[] = cached?.data?.rcc_roster || [];
                const cleanKey = key
                    .toLowerCase()
                    .replace(/^(?:vendor|vnd|rnt)[_-]0*/, '');

                const matched = roster.filter(
                    (r) =>
                        String(r.vendor_id).toLowerCase() === cleanKey ||
                        r.vendor_name?.toLowerCase().includes(cleanKey) ||
                        (r.stall_number &&
                            String(r.stall_number).toLowerCase() === cleanKey),
                );

                if (matched.length > 0) {
                    const first = matched[0];
                    const mappedPayments: Payment[] = matched.map((r) => ({
                        id: r.rental_id,
                        rentalId: r.rental_id,
                        referenceNumber: `RNT-${r.rental_id}`,
                        vendorId: String(r.vendor_id),
                        vendorName: r.vendor_name,
                        vendorEmail: '',
                        paymentType: 'rental',
                        amount: Number(r.monthly_rent || 0),
                        balance: Number(r.total_due || 0),
                        totalAmount: Number(r.total_due || 0),
                        stallNumber: r.stall_number,
                        establishment: r.establishment_name,
                        sectionName: r.section_name,
                        rentalStatus: r.rental_status || 'active',
                        status: (r.payment_status as any) || 'pending',
                        paymentMethod: 'cash',
                        paymentDate: null,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    }));

                    return {
                        vendor: {
                            vendor_id: first.vendor_id,
                            user_id: 0,
                            vendor_name: first.vendor_name,
                            contact_number: '',
                            account_status: 'active',
                        },
                        payments: mappedPayments,
                        hasPendingSecurityDeposit: false,
                    };
                }

                throw err;
            }
        })();

        p.catch(() => vendorCacheRef.current.delete(key));
        vendorCacheRef.current.set(key, { t: Date.now(), p });
        return p;
    };

    // Quick Scanner Modal State
    const [isQuickScanOpen, setIsQuickScanOpen] = useState(false);

    const flashRecordedPaymentId =
        page.props.flash?.recordedPaymentId || page.props.recordedPaymentId;

    const {
        paymentToProcess,
        processPaymentModalOpen,
        setProcessPaymentModalOpen,
        depositPaymentToProcess,
        securityDepositModalOpen,
        setSecurityDepositModalOpen,
        isSubmitting,
        paymentServerError,
        successModalOpen,
        setSuccessModalOpen,
        successPaymentData,
        handleRecordPayment,
        handleRecordPaymentSubmit,
        handleSecurityDepositSuccess,
    } = useRecordPaymentFlow({
        payments: vendorPayments.length > 0 ? vendorPayments : pendingDeposits,
        recordedPaymentId: flashRecordedPaymentId,
        onPaymentSuccess: () => {
            if (selectedVendor) {
                fetchVendorPayments(`vendor-${selectedVendor.vendor_id}`);
            }
        },
    });

    // Keyboard shortcut: Alt + Q to open Quick Scanner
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

    // Check URL params for preselected vendor (e.g. from QRCodeScanner or dashboard)
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const vendorIdParam =
                params.get('vendorId') || params.get('vendor_id');
            const stallParam =
                params.get('stall') || params.get('stall_number') || undefined;
            const rentalIdParam = params.get('rentalId')
                ? Number(params.get('rentalId'))
                : undefined;

            if (vendorIdParam) {
                fetchVendorPayments(
                    `vendor-${vendorIdParam}`,
                    stallParam,
                    rentalIdParam,
                );
            }
        }
    }, []);

    // Fetch vendor payments breakdown from /rcc/vendors/{id}/payments
    const fetchVendorPayments = async (
        vendorIdentifier: string | number,
        targetStall?: string,
        targetRentalId?: number,
    ) => {
        setIsLoadingVendorPayments(true);
        try {
            {
                const data = await loadVendorData(vendorIdentifier);
                const paymentsList: Payment[] = data.payments || [];
                setVendorPayments(paymentsList);
                setHasPendingSecurityDeposit(
                    Boolean(data.hasPendingSecurityDeposit),
                );

                const isSingleStall =
                    paymentsList.length === 1 && Boolean(paymentsList[0]);

                if (!isSingleStall && data.vendor) {
                    setSelectedVendor({
                        vendor_id: data.vendor.vendor_id,
                        user_id: data.vendor.user_id,
                        vendor_name: data.vendor.vendor_name,
                        contact_number: data.vendor.contact_number,
                        account_status: data.vendor.account_status,
                        stalls: paymentsList.map((p) => ({
                            rental_id: p.id,
                            rental_status: p.rentalStatus || 'active',
                            payment_status: p.status,
                            is_overdue: p.status === 'overdue' || Boolean(p.unpaidBills?.some((b) => b.status === 'overdue')),
                            stall_number: p.stallNumber || '-',
                            section_name: p.sectionName || 'General',
                            establishment: p.establishment || 'Public Market',
                            monthly_rent: p.amount,
                            current_balance: p.balance ?? p.amount,
                        })),
                    });
                } else if (isSingleStall) {
                    // Keep user on directory list, don't transition into stall selection screen
                    setSelectedVendor(null);
                }

                if (paymentsList.length === 0) {
                    toast.warning(
                        'No active rentals or pending payments found for this vendor.',
                    );
                    return;
                }

                // If a specific stall was targeted from scanning, open that payment immediately!
                if (targetRentalId || targetStall) {
                    const match = paymentsList.find(
                        (p) =>
                            (targetRentalId &&
                                Number(p.id) === Number(targetRentalId)) ||
                            (targetStall && p.stallNumber === targetStall),
                    );
                    if (match) {
                        handleRecordPayment(match, paymentsList);
                    } else {
                        toast.info(
                            `Stall ${targetStall || ''} was not found in active bills. Showing all available records.`,
                        );
                    }
                } else if (isSingleStall && paymentsList[0]) {
                    // If vendor only has one stall, open the process modal immediately!
                    handleRecordPayment(paymentsList[0], paymentsList);
                }
            }
        } catch {
            toast.error('Unable to fetch vendor rental payments.');
        } finally {
            setIsLoadingVendorPayments(false);
        }
    };

    const handleSelectVendor = (vendor: SearchedVendor) => {
        if (loadingVendorId !== null) return;
        setLoadingVendorId(vendor.vendor_id);
        fetchVendorPayments(`vendor-${vendor.vendor_id}`).finally(() =>
            setLoadingVendorId(null),
        );
    };

    // Stale data guard: drop cache whenever a payment modal opens/closes
    useEffect(() => {
        vendorCacheRef.current.clear();
    }, [processPaymentModalOpen, securityDepositModalOpen, successModalOpen]);

    const handleClearSelection = () => {
        setSelectedVendor(null);
        setVendorPayments([]);
        setHasPendingSecurityDeposit(false);
    };

    const handleQrVendorFound = (
        vendorId: string | number,
        targetStall?: string,
        targetRentalId?: number,
    ) => {
        setIsQuickScanOpen(false);
        fetchVendorPayments(vendorId, targetStall, targetRentalId);
    };

    return (
        <>
            <Head title="Record Payments" />

            <div className="w-full space-y-2.5 sm:space-y-3 pb-24 sm:pb-28 md:pb-2">
                {/* Main Unified Container Shell */}
                <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                    {/* Header Bar */}
                    <div className="border-b border-emerald-500/20 dark:border-emerald-400/20 bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-emerald-50/60 dark:from-emerald-950/40 dark:via-emerald-900/10 dark:to-teal-950/30 px-3.5 sm:px-4 py-3 sm:py-3.5 transition-colors duration-300">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="p-2 sm:p-2.5 rounded-xl bg-emerald-600 text-white shadow-2xs shrink-0">
                                    <CreditCard className="w-5 h-5 sm:w-5.5 sm:h-5.5" />
                                </div>
                                <div>
                                    <h1 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-100 leading-tight">
                                        Record Payments Terminal
                                    </h1>
                                    <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                                        Collect stall rentals and security
                                        deposits with instant official receipt
                                        generation.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                {!isOnline && (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold shadow-2xs">
                                        <WifiOff className="w-3.5 h-3.5 text-amber-700" />
                                        Offline
                                    </span>
                                )}

                                <Button
                                    type="button"
                                    onClick={() => setIsQuickScanOpen(true)}
                                    className="h-8.5 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
                                >
                                    <QrCode className="w-4 h-4" />
                                    <span>Quick Scan</span>
                                    <kbd className="hidden sm:inline-block text-[10px] bg-emerald-800/50 px-1 py-0.2 rounded font-mono">
                                        Alt+Q
                                    </kbd>
                                </Button>

                                <Link
                                    href="/rcc/payment-transaction/scan-qr"
                                    className="inline-flex items-center justify-center h-8.5 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-gray-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-gray-700 shadow-2xs transition-colors gap-1.5"
                                    title="Open Fullscreen Mobile Scanner"
                                >
                                    <Maximize2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                    <span>Full Scanner</span>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Pending Security Deposits Section */}
                    {pendingDeposits && pendingDeposits.length > 0 && (
                        <div className="p-3 sm:p-4 border-b border-slate-100 dark:border-slate-800/80">
                            <PendingDeposits
                                deposits={pendingDeposits}
                                onRecordDeposit={(depositPayment) =>
                                    handleRecordPayment(
                                        depositPayment,
                                        pendingDeposits,
                                    )
                                }
                            />
                        </div>
                    )}

                    {/* Main Content Area */}
                    <div className="p-3.5 sm:p-4">
                        {selectedVendor ? (
                            /* Focused Vendor Payment View */
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleClearSelection}
                                        className="h-8 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg flex items-center gap-1.5 cursor-pointer"
                                    >
                                        <ArrowLeft className="w-4 h-4 text-emerald-600" />
                                        <span>Back to Vendor Directory</span>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleClearSelection}
                                        className="h-8 px-2.5 text-xs font-semibold rounded-lg border-slate-300 dark:border-slate-700 cursor-pointer"
                                    >
                                        Switch Vendor
                                    </Button>
                                </div>

                                {isLoadingVendorPayments ? (
                                    <div className="p-12 text-center flex flex-col items-center justify-center space-y-2">
                                        <RefreshCw className="h-6 w-6 animate-spin text-emerald-600" />
                                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            Loading stalls and rental balance
                                            records...
                                        </span>
                                    </div>
                                ) : (
                                    <VendorSummary
                                        vendor={selectedVendor}
                                        payments={vendorPayments}
                                        hasPendingSecurityDeposit={
                                            hasPendingSecurityDeposit
                                        }
                                        onCollectPayment={(payment) =>
                                            handleRecordPayment(
                                                payment,
                                                vendorPayments,
                                            )
                                        }
                                        onRecordSecurityDeposit={(
                                            depositPayment,
                                        ) =>
                                            handleRecordPayment(
                                                depositPayment,
                                                vendorPayments,
                                            )
                                        }
                                    />
                                )}
                            </div>
                        ) : (
                            /* Clean Vendor Directory View */
                            <div className="space-y-3">
                                <div className="flex items-center justify-between pb-1">
                                    <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Select a vendor below to collect rent or
                                        issue an official receipt.
                                    </p>
                                </div>

                                <VendorDirectory
                                    vendors={vendors}
                                    selectedVendor={selectedVendor}
                                    onSelectVendor={handleSelectVendor}
                                    onPrefetchVendor={(v) =>
                                        loadVendorData(`vendor-${v.vendor_id}`).catch(
                                            () => undefined,
                                        )
                                    }
                                    loadingVendorId={loadingVendorId}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick QR Scanner Modal */}
            <QuickScanModal
                isOpen={isQuickScanOpen}
                onClose={() => setIsQuickScanOpen(false)}
                onVendorFound={handleQrVendorFound}
            />

            {/* Monthly Rental Payment Processing Modal */}
            <ProcessPaymentModal
                isOpen={processPaymentModalOpen}
                onClose={() => setProcessPaymentModalOpen(false)}
                onSubmit={handleRecordPaymentSubmit}
                payment={paymentToProcess}
                loading={isSubmitting}
                serverError={paymentServerError}
            />

            {/* Security Deposit Processing Modal */}
            <ProcessSecurityDepositModal
                isOpen={securityDepositModalOpen}
                onClose={() => setSecurityDepositModalOpen(false)}
                payment={depositPaymentToProcess}
                onSuccess={(pay, amt, meth, dt, nts, orN) =>
                    handleSecurityDepositSuccess(pay, amt, meth, dt, nts, orN)
                }
            />

            {/* Success & Official Receipt Modal */}
            {successPaymentData && (
                <PaymentSuccessModal
                    key={successPaymentData.orNumber}
                    advance={successPaymentData.advance}
                    isOpen={successModalOpen}
                    onClose={() => setSuccessModalOpen(false)}
                    payment={successPaymentData.payment}
                    amountPaid={successPaymentData.amountPaid}
                    paymentMethod={successPaymentData.paymentMethod}
                    paymentDate={successPaymentData.paymentDate}
                    notes={successPaymentData.notes}
                    orNumber={successPaymentData.orNumber}
                    isSecurityDeposit={successPaymentData.isSecurityDeposit}
                    isOfflineQueued={successPaymentData.isOfflineQueued}
                    onScanNext={() => {
                        setSuccessModalOpen(false);
                        handleClearSelection();
                        setIsQuickScanOpen(true);
                    }}
                />
            )}
        </>
    );
}

RecordPaymentsIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
