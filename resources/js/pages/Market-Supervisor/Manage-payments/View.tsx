import {
    ArrowLeft,
    Building2,
    Calendar,
    Mail,
    MapPin,
    PhilippinePeso,
    Phone,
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
import { normalizePaymentStatus } from '@/consts/color';
import type { ActiveStall, VendorPaymentRow } from './payment_types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface ViewModalProps {
    selectedVendor: VendorPaymentRow | null;
    setSelectedVendor: (vendor: VendorPaymentRow | null) => void;
}

function StatusPill({ status }: { status?: string }) {
    const normalized = normalizePaymentStatus(status);
    const configs = {
        completed: {
            dot: 'bg-emerald-400',
            text: 'text-emerald-800',
            bg: 'bg-emerald-100 border-emerald-300',
            label: 'Full Paid',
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
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 dark:text-blue-400 whitespace-nowrap">
                {children}
            </span>
            <div className="flex-1 h-px bg-blue-100 dark:bg-blue-900/40" />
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

    useEffect(() => {
        if (selectedVendor) {
            setActiveTab('overview');
            setSelectedStall(null);
            setStallSearch('');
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
        }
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

    return (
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
                <DialogHeader className="relative overflow-hidden shrink-0 px-4 sm:px-6 md:px-8 py-3 sm:py-4 border-b border-blue-100 dark:border-slate-800 bg-linear-to-r from-blue-500 via-blue-600 to-indigo-600">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%)]" />
                    <div className="absolute -top-10 right-0 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute bottom-0 left-10 h-20 w-20 rounded-full bg-cyan-300/10 blur-2xl" />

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

                        <div className="flex items-center gap-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-1 shrink-0">
                            {[
                                {
                                    key: 'overview' as const,
                                    label: 'Overview',
                                    icon: <User size={11} />,
                                },
                                {
                                    key: 'history' as const,
                                    label: 'History',
                                    icon: <Calendar size={11} />,
                                },
                            ].map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-all duration-200 ${
                                        activeTab === tab.key
                                            ? 'bg-white text-blue-700 shadow-sm'
                                            : 'text-blue-100 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    {tab.icon}
                                    <span className="hidden xs:inline sm:inline">
                                        {tab.label}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </DialogHeader>

                {/* ── Scrollable Body ── */}
                <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-4 md:p-5">
                    {activeTab === 'overview' && selectedVendor && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                            <SectionLabel>Vendor Information</SectionLabel>

                            <Field
                                icon={<User size={11} />}
                                label="Vendor Name"
                                value={fullName}
                                colSpan="col-span-2 sm:col-span-1"
                            />
                            <Field
                                icon={<Mail size={11} />}
                                label="Email Address"
                                value={selectedVendor.email}
                            />
                            <Field
                                icon={<Phone size={11} />}
                                label="Contact Number"
                                value={selectedVendor.contact_number}
                            />
                            <Field
                                icon={<ShieldCheck size={11} />}
                                label="Account Status"
                                value={selectedVendor.account_status}
                            />
                            <Field
                                icon={<Store size={11} />}
                                label="Active Stalls"
                                value={`${selectedVendor.active_stalls.length} stall${selectedVendor.active_stalls.length === 1 ? '' : 's'}`}
                            />
                        </div>
                    )}

                    {activeTab === 'history' && selectedVendor && (
                        <div className="flex flex-col gap-3">
                            {!selectedStall ? (
                                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                    <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                        <Store
                                            size={13}
                                            className="text-blue-500"
                                        />
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                            Active Stalls
                                        </span>
                                        <span className="text-[11px] text-blue-500 dark:text-blue-400 ml-auto">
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
                                            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-8 text-center">
                                                <Store className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                <p className="text-sm text-gray-500 dark:text-slate-400">
                                                    {stallSearch
                                                        ? 'No stalls match your search'
                                                        : 'No active stalls for this vendor'}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                {filteredStalls.map((stall) => (
                                                    <button
                                                        key={stall.rental_id}
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedStall(
                                                                stall,
                                                            )
                                                        }
                                                        className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                                                    >
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                                            <div className="min-w-0">
                                                                <p className="text-xs font-medium text-gray-800 dark:text-slate-100 truncate">
                                                                    Stall{' '}
                                                                    {
                                                                        stall
                                                                            .stall
                                                                            .stall_number
                                                                    }
                                                                </p>
                                                                <p className="text-[10px] text-gray-500 dark:text-slate-400 truncate">
                                                                    {
                                                                        stall
                                                                            .stall
                                                                            .establishment
                                                                            ?.name
                                                                    }{' '}
                                                                    ·{' '}
                                                                    {
                                                                        stall
                                                                            .stall
                                                                            .section
                                                                            ?.section_name
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-5 sm:pl-0">
                                                            <span
                                                                className={`text-xs font-bold ${
                                                                    stall.monthly_rent *
                                                                        12 -
                                                                        stall.payments.reduce(
                                                                            (
                                                                                s,
                                                                                p,
                                                                            ) =>
                                                                                s +
                                                                                p.amount,
                                                                            0,
                                                                        ) >
                                                                    0
                                                                        ? 'text-red-600 dark:text-red-400'
                                                                        : 'text-emerald-600 dark:text-emerald-400'
                                                                }`}
                                                            >
                                                                ₱
                                                                {(
                                                                    stall.monthly_rent *
                                                                        12 -
                                                                    stall.payments.reduce(
                                                                        (
                                                                            s,
                                                                            p,
                                                                        ) =>
                                                                            s +
                                                                            p.amount,
                                                                        0,
                                                                    )
                                                                ).toLocaleString(
                                                                    'en-PH',
                                                                    {
                                                                        minimumFractionDigits: 2,
                                                                    },
                                                                )}
                                                            </span>
                                                            <StatusPill
                                                                status={
                                                                    stall.payment_status
                                                                }
                                                            />
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Back to Stalls Button */}
                                    <button
                                        type="button"
                                        onClick={() => setSelectedStall(null)}
                                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors w-fit"
                                    >
                                        <ArrowLeft size={13} />
                                        Back to Stalls
                                    </button>

                                    {/* Stall Info */}
                                    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                        <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                            <Store
                                                size={13}
                                                className="text-blue-500"
                                            />
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                                Stall{' '}
                                                {
                                                    selectedStall.stall
                                                        .stall_number
                                                }
                                            </span>
                                            <div className="ml-auto">
                                                <StatusPill
                                                    status={
                                                        selectedStall.payment_status
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 p-3 sm:p-4">
                                            <Field
                                                icon={<Store size={11} />}
                                                label="Stall Number"
                                                value={
                                                    selectedStall.stall
                                                        .stall_number
                                                }
                                            />
                                            <Field
                                                icon={<Building2 size={11} />}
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
                                                    selectedStall.stall.section
                                                        ?.section_name
                                                }
                                            />
                                            <Field
                                                icon={<Calendar size={11} />}
                                                label="Start Date"
                                                value={formatFilipinoDate(
                                                    selectedStall.start_date,
                                                )}
                                            />
                                            <Field
                                                icon={<Calendar size={11} />}
                                                label="End Date"
                                                value={formatFilipinoDate(
                                                    selectedStall.end_date,
                                                )}
                                            />
                                            <Field
                                                icon={
                                                    <PhilippinePeso size={11} />
                                                }
                                                label="Monthly Rent"
                                                value={formatCurrency(
                                                    selectedStall.monthly_rent,
                                                    'PHP',
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Payment History */}
                                    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                                        <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                                            <Calendar
                                                size={13}
                                                className="text-blue-500"
                                            />
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                                Payment History
                                            </span>
                                            <span className="text-[11px] text-blue-500 dark:text-blue-400 ml-auto">
                                                {selectedStall.payments.length}{' '}
                                                record
                                                {selectedStall.payments
                                                    .length === 1
                                                    ? ''
                                                    : 's'}
                                            </span>
                                        </div>

                                        <div className="p-3 sm:p-4">
                                            {selectedStall.payments.length ===
                                            0 ? (
                                                <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-8 text-center">
                                                    <Calendar className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                                                    <p className="text-sm text-gray-500 dark:text-slate-400">
                                                        No payment records for
                                                        this stall
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    {selectedStall.payments.map(
                                                        (payment) => {
                                                            return (
                                                                <div
                                                                    key={
                                                                        payment.id
                                                                    }
                                                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                                                >
                                                                    <div className="flex items-center gap-3 min-w-0">
                                                                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                                                        <div className="min-w-0">
                                                                            <p className="text-xs font-medium text-gray-800 dark:text-slate-100 truncate">
                                                                                {formatFilipinoDate(
                                                                                    payment.payment_date ??
                                                                                        payment.created_at,
                                                                                )}
                                                                            </p>
                                                                            <p className="text-[10px] text-gray-500 dark:text-slate-400 truncate">
                                                                                #
                                                                                {
                                                                                    payment.id
                                                                                }
                                                                                {payment.payment_method
                                                                                    ? ` · ${payment.payment_method.charAt(0).toUpperCase() + payment.payment_method.slice(1)}`
                                                                                    : ''}
                                                                            </p>
                                                                        </div>
                                                                    </div>

                                                                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-5 sm:pl-0">
                                                                        <p className="text-xs font-semibold text-gray-800 dark:text-slate-100">
                                                                            {formatCurrency(
                                                                                payment.amount,
                                                                                'PHP',
                                                                            )}
                                                                        </p>
                                                                        {payment.recorded_by && (
                                                                            <p className="text-[10px] text-gray-500 dark:text-slate-400">
                                                                                By:{' '}
                                                                                {
                                                                                    payment
                                                                                        .recorded_by
                                                                                        .username
                                                                                }
                                                                            </p>
                                                                        )}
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

                <div className="flex-shrink-0 px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex justify-end">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedVendor(null)}
                            className="rounded-xl h-9 px-4 text-xs font-semibold"
                        >
                            Close
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
