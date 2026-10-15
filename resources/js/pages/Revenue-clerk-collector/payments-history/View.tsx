import {
    ArrowLeft,
    Building2,
    Calendar,
    Check,
    ChevronDown,
    Copy,
    Download,
    FileCheck,
    Mail,
    MapPin,
    PhilippinePeso,
    Phone,
    Printer,
    Receipt,
    ShieldCheck,
    Store,
    User,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PAYMENT_STATUS_COLORS, normalizePaymentStatus } from '@/consts/color';
import OfficialReceipt, {
    type CollectionItem,
} from '@/pages/Revenue-clerk-collector/payment-transaction/receipt/OfficialReceipt';
import { downloadReceiptAsImage } from '@/utils/downloadReceiptImage';
import { printOfficialReceiptElement } from '@/utils/printOfficialReceipt';
import type { ActiveStall, StallPayment, VendorPaymentRow } from './types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface ViewModalProps {
    selectedVendor: VendorPaymentRow | null;
    setSelectedVendor: (vendor: VendorPaymentRow | null) => void;
}

function StatusPill({ status, balance }: { status?: string; balance?: number }) {
    const normalized = normalizePaymentStatus(status);
    const hasBalance = balance !== undefined && Number(balance) > 0;
    const configs = {
        completed: {
            dot: hasBalance ? 'bg-amber-400' : 'bg-emerald-400',
            text: hasBalance ? 'text-amber-800' : 'text-emerald-800',
            bg: hasBalance
                ? 'bg-amber-100 border-amber-300'
                : 'bg-emerald-100 border-emerald-300',
            label: hasBalance ? 'Partial Pay' : 'Fully Paid',
        },
        partial: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Partial Pay',
        },
        overdue: {
            dot: 'bg-red-400',
            text: 'text-red-800',
            bg: 'bg-red-100 border-red-300',
            label: 'Overdue',
        },
        pending: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Pending',
        },
    } as const;
    const cfg = configs[normalized as keyof typeof configs] ?? configs.pending;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.bg} ${cfg.text}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
}

function Field({
    icon,
    label,
    value,
    colSpan,
}: {
    icon: React.ReactNode;
    label: string;
    value?: string | null;
    colSpan?: string;
}) {
    return (
        <div
            className={`flex flex-col gap-1 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 px-3 py-2.5 ${colSpan ?? ''}`}
        >
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <span className="text-slate-400 dark:text-slate-500 shrink-0">
                    {icon}
                </span>
                {label}
            </span>
            <span className="text-[13px] font-medium text-slate-800 dark:text-slate-100 leading-snug break-words">
                {value || '—'}
            </span>
        </div>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="col-span-2 sm:col-span-3 flex items-center gap-2 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-emerald-100 dark:bg-emerald-900/40" />
        </div>
    );
}

export default function ViewModal({
    selectedVendor,
    setSelectedVendor,
}: ViewModalProps) {
    const [activeTab, setActiveTab] = useState<'overview' | 'history'>(
        'overview',
    );
    const [selectedStall, setSelectedStall] = useState<ActiveStall | null>(
        null,
    );
    const [stallSearch, setStallSearch] = useState<string>('');
    const [selectedReceiptPayment, setSelectedReceiptPayment] =
        useState<StallPayment | null>(null);
    const [copiedRef, setCopiedRef] = useState(false);

    useEffect(() => {
        if (selectedVendor) {
            setActiveTab('overview');
            setSelectedStall(null);
            setStallSearch('');
            setSelectedReceiptPayment(null);
        }
    }, [selectedVendor]);

    const filteredStalls =
        selectedVendor?.active_stalls.filter((stall) => {
            if (!stallSearch) return true;
            const searchLower = stallSearch.toLowerCase();
            return (
                stall.stall.stall_number.toLowerCase().includes(searchLower) ||
                (stall.stall.establishment?.name
                    ?.toLowerCase()
                    .includes(searchLower) ??
                    false) ||
                (stall.stall.section?.section_name
                    ?.toLowerCase()
                    .includes(searchLower) ??
                    false)
            );
        }) || [];

    const resetOnClose = (open: boolean) => {
        if (!open) {
            setActiveTab('overview');
            setSelectedStall(null);
            setSelectedVendor(null);
            setSelectedReceiptPayment(null);
        }
    };

    const [isPrintingOR, setIsPrintingOR] = useState(false);
    const [isDownloadingImage, setIsDownloadingImage] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const handlePrintOR = () => {
        const receiptEl = document.getElementById(
            'official-receipt-print-area',
        );
        if (!receiptEl) {
            window.print();
            return;
        }
        setIsPrintingOR(true);
        printOfficialReceiptElement(receiptEl);
        setTimeout(() => setIsPrintingOR(false), 700);
    };

    const handleDownloadReceiptImage = async (
        format: 'png' | 'jpeg' = 'png',
    ) => {
        const receiptEl = document.getElementById(
            'official-receipt-print-area',
        );
        if (!receiptEl || !selectedReceiptPayment) return;
        setIsDownloadingImage(true);
        try {
            const orNum =
                selectedReceiptPayment.payment_tracking_number ||
                `OR_${selectedReceiptPayment.id}`;
            const ext = format === 'jpeg' ? 'jpg' : 'png';
            await downloadReceiptAsImage(receiptEl, {
                filename: `Official_Receipt_${String(orNum).replace(/\s+/g, '_')}.${ext}`,
                format,
            });
        } catch (err) {
            console.error('Failed to download receipt image:', err);
        } finally {
            setIsDownloadingImage(false);
        }
    };

    const handleDownloadPdf = (paymentId: number) => {
        window.open(`/payments/${paymentId}/receipt/pdf`, '_blank');
    };

    const handleCopyRef = (ref: string) => {
        navigator.clipboard.writeText(ref);
        setCopiedRef(true);
        setTimeout(() => setCopiedRef(false), 2000);
    };

    const fullName = selectedVendor
        ? `${selectedVendor.first_name} ${selectedVendor.last_name}`
        : '';
    const initials = fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('');

    // Prepare Official Receipt data for preview modal
    const receiptCollections: CollectionItem[] =
        selectedReceiptPayment && selectedStall
            ? [
                  {
                      natureOfCollection:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? 'Security Deposit'
                              : `Monthly Stall Rental (Stall ${selectedStall.stall.stall_number})`,
                      accountCode:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? '652-01'
                              : '642-01',
                      amount: selectedReceiptPayment.amount,
                  },
              ]
            : [];

    const receiptStallInfo = selectedStall
        ? `Stall #${selectedStall.stall.stall_number}${
              selectedStall.stall.establishment?.name
                  ? ` (${selectedStall.stall.establishment.name})`
                  : ''
          }`
        : undefined;

    const receiptCollectorName = selectedReceiptPayment?.recorded_by
        ? selectedReceiptPayment.recorded_by.full_name ||
          selectedReceiptPayment.recorded_by.username
        : 'REVENUE CLERK';

    return (
        <>
            <Dialog open={!!selectedVendor} onOpenChange={resetOnClose}>
                <DialogContent
                    className="
                        p-0 overflow-hidden border-none shadow-2xl flex flex-col
                        bg-slate-100 dark:bg-slate-950

                        /* Mobile – full screen */
                        w-screen! max-w-none !h-[100dvh] !rounded-none !translate-x-0 !translate-y-0 !top-0 !left-0

                        /* sm+ – slide up from bottom as sheet */
                        sm:!w-[95vw] sm:!max-w-none sm:!max-h-[95vh] sm:!rounded-2xl sm:!top-1/2 sm:!left-1/2 sm:!-translate-x-1/2 sm:!-translate-y-1/2

                        /* md+ – regular centered dialog */
                        md:!w-[80vw] md:!max-w-[1240px] md:!max-h-[85vh]
                    "
                >
                    {/* ── Header ── */}
                    <DialogHeader className="relative overflow-hidden shrink-0 px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-b border-emerald-100 dark:border-slate-800 bg-linear-to-r from-emerald-600 via-teal-600 to-emerald-700">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%)]" />
                        <div className="absolute -top-10 right-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
                        <div className="absolute bottom-0 left-10 h-20 w-20 rounded-full bg-emerald-300/10 blur-2xl" />

                        <div className="relative flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-sm shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold text-white">
                                        {initials || '?'}
                                    </span>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                                    <DialogTitle className="text-xs sm:text-sm font-semibold text-white truncate leading-tight">
                                        {fullName || 'Vendor Details'}
                                    </DialogTitle>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                                {[
                                    {
                                        key: 'overview' as const,
                                        label: 'Overview & Stalls',
                                        icon: <User size={12} />,
                                    },
                                    {
                                        key: 'history' as const,
                                        label: selectedStall
                                            ? `History (#${selectedStall.stall.stall_number})`
                                            : 'Payment History',
                                        icon: <Calendar size={12} />,
                                    },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                                            activeTab === tab.key
                                                ? 'bg-white text-emerald-700 shadow-sm'
                                                : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                                        }`}
                                    >
                                        {tab.icon}
                                        <span className="truncate max-w-[130px] sm:max-w-none">
                                            {tab.label}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </DialogHeader>

                    {/* ── Scrollable Body ── */}
                    <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                        {/* TAB 1: OVERVIEW & ACTIVE STALLS */}
                        {activeTab === 'overview' && selectedVendor && (
                            <div className="flex flex-col gap-4">
                                {/* Vendor Information Grid */}
                                <div>
                                    <SectionLabel>Vendor Profile</SectionLabel>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3 mt-2">
                                        <Field
                                            icon={<User size={11} />}
                                            label="Vendor Name"
                                            value={fullName}
                                            colSpan="col-span-2 sm:col-span-1 md:col-span-1"
                                        />
                                        <Field
                                            icon={<Mail size={11} />}
                                            label="Email Address"
                                            value={selectedVendor.email}
                                        />
                                        <Field
                                            icon={<Phone size={11} />}
                                            label="Contact Number"
                                            value={
                                                selectedVendor.contact_number
                                            }
                                        />
                                        <Field
                                            icon={<ShieldCheck size={11} />}
                                            label="Account Status"
                                            value={
                                                selectedVendor.account_status
                                            }
                                        />
                                        <Field
                                            icon={<Store size={11} />}
                                            label="Active Stalls"
                                            value={`${selectedVendor.active_stalls.length} stall${selectedVendor.active_stalls.length === 1 ? '' : 's'}`}
                                        />
                                    </div>
                                </div>

                                {/* Active Stalls Section */}
                                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-emerald-50/80 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40">
                                        <div className="flex items-center gap-2">
                                            <Store
                                                size={14}
                                                className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                            />
                                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                                Select Active Stall to View
                                                Payment History
                                            </span>
                                        </div>
                                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/50 px-2.5 py-0.5 rounded-full w-fit">
                                            {filteredStalls.length} stall
                                            {filteredStalls.length === 1
                                                ? ''
                                                : 's'}
                                        </span>
                                    </div>

                                    <div className="p-3 sm:p-4">
                                        <div className="mb-3">
                                            <SearchBarFilter
                                                value={stallSearch}
                                                onChange={setStallSearch}
                                                placeholder="Search stalls by number, establishment, or section..."
                                                className="w-full"
                                            />
                                        </div>
                                        {filteredStalls.length === 0 ? (
                                            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-8 text-center">
                                                <Store className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                <p className="text-sm text-gray-500 dark:text-slate-400">
                                                    {stallSearch
                                                        ? 'No stalls match your search'
                                                        : 'No active stalls for this vendor'}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                                {filteredStalls.map((stall) => {
                                                    const isSelected =
                                                        selectedStall?.rental_id ===
                                                        stall.rental_id;
                                                    return (
                                                        <button
                                                            key={
                                                                stall.rental_id
                                                            }
                                                            type="button"
                                                            onClick={() => {
                                                                setSelectedStall(
                                                                    stall,
                                                                );
                                                                setActiveTab(
                                                                    'history',
                                                                );
                                                            }}
                                                            className={`group relative flex flex-col justify-between p-3.5 rounded-xl border transition-all text-left cursor-pointer ${
                                                                isSelected
                                                                    ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 shadow-xs'
                                                                    : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 hover:bg-emerald-50/50 dark:hover:bg-slate-800 hover:border-emerald-200 dark:hover:border-slate-600'
                                                            }`}
                                                        >
                                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                                                                        <Store
                                                                            size={
                                                                                15
                                                                            }
                                                                        />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                                                                            Stall{' '}
                                                                            {
                                                                                stall
                                                                                    .stall
                                                                                    .stall_number
                                                                            }
                                                                        </p>
                                                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                                            {stall
                                                                                .stall
                                                                                .establishment
                                                                                ?.name ||
                                                                                'Main Market'}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <StatusPill
                                                                    status={
                                                                        stall.payment_status
                                                                    }
                                                                />
                                                            </div>

                                                            <div className="pt-2.5 border-t border-slate-200/60 dark:border-slate-700/50 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                                                                <span>
                                                                    {stall.stall
                                                                        .section
                                                                        ?.section_name ||
                                                                        'General Section'}
                                                                </span>
                                                                <span className="font-semibold text-emerald-600 dark:text-emerald-400 group-hover:underline flex items-center gap-1">
                                                                    View History
                                                                    &rarr;
                                                                </span>
                                                            </div>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: PAYMENT HISTORY FOR SELECTED STALL */}
                        {activeTab === 'history' && selectedVendor && (
                            <div className="flex flex-col gap-3">
                                {!selectedStall ? (
                                    <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 sm:p-12 text-center flex flex-col items-center justify-center">
                                        <div className="h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mb-3">
                                            <Store size={24} />
                                        </div>
                                        <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                                            No Stall Selected
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                                            Please choose an active stall from
                                            the Overview tab to view its
                                            complete payment history.
                                        </p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                setActiveTab('overview')
                                            }
                                            className="mt-4 rounded-xl text-xs font-semibold"
                                        >
                                            <ArrowLeft
                                                size={13}
                                                className="mr-1.5"
                                            />
                                            Go to Overview & Stalls
                                        </Button>
                                    </div>
                                ) : (
                                    <>
                                        {/* Top Navigation & Quick Switch Bar */}
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setActiveTab('overview')
                                                }
                                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
                                            >
                                                <ArrowLeft size={13} />
                                                Back to All Stalls
                                            </button>

                                            {/* Stall Quick Switcher if vendor has multiple stalls */}
                                            {selectedVendor.active_stalls
                                                .length > 1 && (
                                                <div className="flex items-center gap-1.5 overflow-x-auto py-1 max-w-full">
                                                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 hidden sm:inline">
                                                        Switch Stall:
                                                    </span>
                                                    {selectedVendor.active_stalls.map(
                                                        (stall) => {
                                                            const isCurrent =
                                                                stall.rental_id ===
                                                                selectedStall.rental_id;
                                                            return (
                                                                <button
                                                                    key={
                                                                        stall.rental_id
                                                                    }
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setSelectedStall(
                                                                            stall,
                                                                        )
                                                                    }
                                                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                                                                        isCurrent
                                                                            ? 'bg-emerald-600 text-white shadow-xs'
                                                                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                                                                    }`}
                                                                >
                                                                    Stall{' '}
                                                                    {
                                                                        stall
                                                                            .stall
                                                                            .stall_number
                                                                    }
                                                                </button>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* Stall Metadata Header */}
                                        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                                            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-emerald-50/80 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40">
                                                <div className="flex items-center gap-2">
                                                    <Store
                                                        size={14}
                                                        className="text-emerald-600 dark:text-emerald-400"
                                                    />
                                                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                                        Stall{' '}
                                                        {
                                                            selectedStall.stall
                                                                .stall_number
                                                        }{' '}
                                                        Information
                                                    </span>
                                                </div>
                                                <StatusPill
                                                    status={
                                                        selectedStall.payment_status
                                                    }
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 sm:gap-3 p-3 sm:p-4">
                                                <Field
                                                    icon={<Store size={11} />}
                                                    label="Stall Number"
                                                    value={
                                                        selectedStall.stall
                                                            .stall_number
                                                    }
                                                />
                                                <Field
                                                    icon={
                                                        <Building2 size={11} />
                                                    }
                                                    label="Establishment"
                                                    value={
                                                        selectedStall.stall
                                                            .establishment?.name
                                                    }
                                                />
                                                <Field
                                                    icon={<MapPin size={11} />}
                                                    label="Section"
                                                    value={
                                                        selectedStall.stall
                                                            .section
                                                            ?.section_name
                                                    }
                                                />
                                                <Field
                                                    icon={
                                                        <Calendar size={11} />
                                                    }
                                                    label="Start Date"
                                                    value={formatFilipinoDate(
                                                        selectedStall.start_date,
                                                    )}
                                                />
                                                <Field
                                                    icon={
                                                        <Calendar size={11} />
                                                    }
                                                    label="End Date"
                                                    value={formatFilipinoDate(
                                                        selectedStall.end_date,
                                                    )}
                                                />
                                                <Field
                                                    icon={
                                                        <PhilippinePeso
                                                            size={11}
                                                        />
                                                    }
                                                    label="Monthly Rent"
                                                    value={formatCurrency(
                                                        selectedStall.monthly_rent,
                                                        'PHP',
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        {/* Payment Records Section */}
                                        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                                            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-emerald-50/80 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40">
                                                <div className="flex items-center gap-2">
                                                    <Calendar
                                                        size={14}
                                                        className="text-emerald-600 dark:text-emerald-400"
                                                    />
                                                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                                        Payment History Records
                                                    </span>
                                                </div>
                                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/50 px-2.5 py-0.5 rounded-full">
                                                    {
                                                        selectedStall.payments
                                                            .length
                                                    }{' '}
                                                    record
                                                    {selectedStall.payments
                                                        .length === 1
                                                        ? ''
                                                        : 's'}
                                                </span>
                                            </div>

                                            <div className="p-3 sm:p-4">
                                                {selectedStall.payments
                                                    .length === 0 ? (
                                                    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-8 text-center">
                                                        <Calendar className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                        <p className="text-sm text-gray-500 dark:text-slate-400">
                                                            No payment records
                                                            found for this stall
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {selectedStall.payments.map(
                                                            (payment) => {
                                                                const pStatus =
                                                                    payment.payment_status
                                                                        ? normalizePaymentStatus(
                                                                              payment.payment_status,
                                                                          )
                                                                        : 'completed';
                                                                const cfg =
                                                                    PAYMENT_STATUS_COLORS[
                                                                        pStatus
                                                                    ] ??
                                                                    PAYMENT_STATUS_COLORS.completed;
                                                                const labels: Record<
                                                                    string,
                                                                    string
                                                                > = {
                                                                    completed:
                                                                        'Paid',
                                                                    partial:
                                                                        'Partial',
                                                                    overdue:
                                                                        'Overdue',
                                                                    pending:
                                                                        'Pending',
                                                                };

                                                                return (
                                                                    <div
                                                                        key={
                                                                            payment.id
                                                                        }
                                                                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl border transition-colors ${cfg.bg} ${cfg.border}`}
                                                                    >
                                                                        <div className="flex items-center gap-3 min-w-0">
                                                                            <div
                                                                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        cfg.hex,
                                                                                }}
                                                                            />
                                                                            <div className="min-w-0">
                                                                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                                                                    {formatFilipinoDate(
                                                                                        payment.payment_date ??
                                                                                            payment.created_at,
                                                                                    )}
                                                                                </p>
                                                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                                                    Transaction
                                                                                    #
                                                                                    {
                                                                                        payment.id
                                                                                    }
                                                                                    {payment.payment_tracking_number
                                                                                        ? ` · Ref: ${payment.payment_tracking_number}`
                                                                                        : ''}
                                                                                    {payment.payment_method
                                                                                        ? ` · ${payment.payment_method.charAt(0).toUpperCase() + payment.payment_method.slice(1)}`
                                                                                        : ''}
                                                                                </p>
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0 pl-5 sm:pl-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-200/50 dark:border-slate-700/50">
                                                                            <span
                                                                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cfg.bg} ${cfg.text} ${cfg.border}`}
                                                                            >
                                                                                {labels[
                                                                                    pStatus
                                                                                ] ||
                                                                                    pStatus}
                                                                            </span>
                                                                            <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                                                                {formatCurrency(
                                                                                    payment.amount,
                                                                                    'PHP',
                                                                                )}
                                                                            </p>
                                                                            {payment.recorded_by && (
                                                                                <span className="text-[10px] bg-slate-200/70 dark:bg-slate-700/70 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-300 font-medium">
                                                                                    Collector:{' '}
                                                                                    {
                                                                                        payment
                                                                                            .recorded_by
                                                                                            .username
                                                                                    }
                                                                                </span>
                                                                            )}

                                                                            {/* OR Action Buttons */}
                                                                            <div className="flex items-center gap-1.5 ml-auto sm:ml-2">
                                                                                <Button
                                                                                    type="button"
                                                                                    size="sm"
                                                                                    variant="outline"
                                                                                    onClick={() =>
                                                                                        setSelectedReceiptPayment(
                                                                                            payment,
                                                                                        )
                                                                                    }
                                                                                    className="h-7.5 px-2.5 text-[11px] font-bold border-emerald-300 dark:border-emerald-700/70 text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 shadow-2xs transition-all cursor-pointer rounded-lg"
                                                                                    title="View Official Receipt"
                                                                                >
                                                                                    <Receipt className="w-3.5 h-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
                                                                                    <span>
                                                                                        View
                                                                                        OR
                                                                                    </span>
                                                                                </Button>
                                                                                <Button
                                                                                    type="button"
                                                                                    size="sm"
                                                                                    variant="ghost"
                                                                                    onClick={() =>
                                                                                        handleDownloadPdf(
                                                                                            payment.id,
                                                                                        )
                                                                                    }
                                                                                    className="h-7.5 w-7.5 p-0 text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-lg cursor-pointer transition-colors"
                                                                                    title="Download PDF"
                                                                                >
                                                                                    <Download className="w-3.5 h-3.5" />
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            },
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex-shrink-0 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        <div className="flex justify-end">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedVendor(null)}
                                className="rounded-xl h-9 px-4 text-xs font-semibold cursor-pointer"
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ═══ OFFICIAL RECEIPT PREVIEW MODAL ═══ */}
            {selectedReceiptPayment && (
                <Dialog
                    open={!!selectedReceiptPayment}
                    onOpenChange={(open) => {
                        if (!open) {
                            setSelectedReceiptPayment(null);
                        }
                    }}
                >
                    <DialogContent
                        showCloseButton={false}
                        className="max-w-xl w-[calc(100vw-1.5rem)] max-h-[94vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 shadow-2xl rounded-2xl"
                    >
                        {/* Print Isolation Style */}
                        <style>{`
                            @media print {
                                body * {
                                    visibility: hidden !important;
                                }
                                #official-receipt-print-area, #official-receipt-print-area * {
                                    visibility: visible !important;
                                }
                                #official-receipt-print-area {
                                    position: fixed !important;
                                    left: 0 !important;
                                    top: 0 !important;
                                    width: 365px !important;
                                    margin: 0 !important;
                                    padding: 0 !important;
                                    background: white !important;
                                }
                            }
                        `}</style>

                        {/* Header Banner */}
                        <div className="relative px-4 sm:px-6 py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white shadow-xs shrink-0">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-sm">
                                        <Receipt className="w-5 h-5 text-emerald-100" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <DialogTitle className="text-sm sm:text-base font-bold text-white tracking-tight leading-tight truncate">
                                                Official Receipt
                                            </DialogTitle>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/25 shrink-0">
                                                Form 51
                                            </span>
                                        </div>
                                        <p className="text-xs text-emerald-100 mt-0.5 truncate font-medium">
                                            {fullName}
                                            {receiptStallInfo
                                                ? ` · ${receiptStallInfo}`
                                                : ''}
                                        </p>
                                    </div>
                                </div>

                                {/* Header Actions */}
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handlePrintOR}
                                        disabled={isPrintingOR}
                                        className="h-8 px-3 text-xs font-bold bg-white text-emerald-800 hover:bg-emerald-50 shadow-xs transition-all cursor-pointer"
                                    >
                                        <Printer className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                                        <span>
                                            {isPrintingOR
                                                ? 'Printing...'
                                                : 'Print OR'}
                                        </span>
                                    </Button>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={isDownloadingImage}
                                                className="h-8 px-2.5 text-xs font-semibold border-white/30 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer flex items-center gap-1"
                                                title="Download official receipt image (PNG or JPG)"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>
                                                    {isDownloadingImage
                                                        ? 'Saving...'
                                                        : 'Image'}
                                                </span>
                                                <ChevronDown className="w-3 h-3 opacity-70" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="end"
                                            className="w-40 z-50 bg-white text-slate-800 shadow-md"
                                        >
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleDownloadReceiptImage(
                                                        'png',
                                                    )
                                                }
                                                className="cursor-pointer text-xs flex items-center gap-2 px-2.5 py-1.5 hover:bg-emerald-50 hover:text-emerald-800"
                                            >
                                                <span className="font-bold text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                                                    PNG
                                                </span>
                                                <span>High Quality</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    handleDownloadReceiptImage(
                                                        'jpeg',
                                                    )
                                                }
                                                className="cursor-pointer text-xs flex items-center gap-2 px-2.5 py-1.5 hover:bg-emerald-50 hover:text-emerald-800"
                                            >
                                                <span className="font-bold text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                                    JPG
                                                </span>
                                                <span>Standard Image</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>

                        {/* Quick Summary Strip */}
                        <div className="px-4 sm:px-6 py-2 bg-emerald-50/90 border-b border-emerald-200/80 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                            <div className="flex items-center gap-2">
                                <span className="text-emerald-900 font-medium">
                                    Total Paid:
                                </span>
                                <span className="font-bold text-emerald-800 text-sm">
                                    {formatCurrency(
                                        selectedReceiptPayment.amount,
                                    )}
                                </span>
                                <span className="text-emerald-400">·</span>
                                <span className="text-emerald-800 uppercase font-semibold text-[11px] bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                                    {selectedReceiptPayment.payment_method ||
                                        'cash'}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    handleCopyRef(
                                        selectedReceiptPayment.payment_tracking_number ||
                                            String(selectedReceiptPayment.id),
                                    )
                                }
                                className="flex items-center gap-1 text-[11px] font-mono text-emerald-800 hover:text-emerald-950 bg-white hover:bg-emerald-100/70 px-2.5 py-1 rounded-md border border-emerald-300 shadow-2xs transition-colors cursor-pointer"
                                title="Click to copy Reference Number"
                            >
                                {copiedRef ? (
                                    <>
                                        <Check className="w-3 h-3 text-emerald-600 font-bold" />
                                        <span className="text-emerald-600 font-sans font-bold">
                                            Copied!
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="w-3 h-3 text-emerald-600" />
                                        <span>
                                            {selectedReceiptPayment.payment_tracking_number ||
                                                `#${selectedReceiptPayment.id}`}
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Document Viewer Stage (Green Theme) */}
                        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 select-none">
                            <div className="relative shadow-xl rounded-sm border border-emerald-200 bg-white transition-all">
                                <div className="p-1 sm:p-2 bg-white rounded-xs">
                                    <OfficialReceipt
                                        receiptNumber={
                                            selectedReceiptPayment.payment_tracking_number ||
                                            String(
                                                selectedReceiptPayment.id,
                                            ).padStart(7, '0')
                                        }
                                        paymentDate={
                                            selectedReceiptPayment.payment_date
                                                ? formatFilipinoDate(
                                                      selectedReceiptPayment.payment_date,
                                                  )
                                                : undefined
                                        }
                                        payorName={fullName}
                                        stallInfo={receiptStallInfo}
                                        collections={receiptCollections}
                                        totalAmount={
                                            selectedReceiptPayment.amount
                                        }
                                        paymentMethod={
                                            selectedReceiptPayment.payment_method ||
                                            'cash'
                                        }
                                        collectionOfficer={receiptCollectorName}
                                        officeName="OFFICE OF THE TREASURER"
                                        locationName="Province of Davao De Oro"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-4 sm:px-6 py-3 bg-white border-t border-emerald-100 flex items-center justify-between gap-3 shrink-0">
                            <div className="text-xs text-emerald-900 hidden sm:flex items-center gap-1.5 font-medium">
                                <FileCheck className="w-4 h-4 text-emerald-600" />
                                <span>
                                    Official Receipt (Accountable Form No. 51)
                                </span>
                            </div>

                            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        setSelectedReceiptPayment(null)
                                    }
                                    className="h-9 px-4 text-xs font-semibold border-emerald-200 text-emerald-900 hover:bg-emerald-50"
                                >
                                    Close
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handlePrintOR}
                                    disabled={isPrintingOR}
                                    className="h-9 px-4 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm cursor-pointer flex items-center gap-1.5"
                                >
                                    <Printer className="w-3.5 h-3.5 mr-1" />
                                    <span>
                                        {isPrintingOR
                                            ? 'Printing...'
                                            : 'Print OR'}
                                    </span>
                                </Button>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            type="button"
                                            disabled={isDownloadingImage}
                                            className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer flex items-center gap-1.5"
                                            title="Download official receipt image (PNG or JPG)"
                                        >
                                            <Download className="w-3.5 h-3.5" />
                                            <span>
                                                {isDownloadingImage
                                                    ? 'Saving...'
                                                    : 'Download Image'}
                                            </span>
                                            <ChevronDown className="w-3 h-3 opacity-80" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="end"
                                        className="w-48 z-50 bg-white text-slate-800 shadow-md"
                                    >
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleDownloadReceiptImage(
                                                    'png',
                                                )
                                            }
                                            className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800"
                                        >
                                            <span className="font-bold text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                                                PNG
                                            </span>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    Download as PNG
                                                </span>
                                                <span className="text-[10px] text-slate-500">
                                                    Best quality & crisp text
                                                </span>
                                            </div>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            onClick={() =>
                                                handleDownloadReceiptImage(
                                                    'jpeg',
                                                )
                                            }
                                            className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800"
                                        >
                                            <span className="font-bold text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                                JPG
                                            </span>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    Download as JPG
                                                </span>
                                                <span className="text-[10px] text-slate-500">
                                                    Compressed standard image
                                                </span>
                                            </div>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}
