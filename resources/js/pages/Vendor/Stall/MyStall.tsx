import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Archive,
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Hash,
    History,
    Info,
    MapPin,
    PhilippinePeso,
    Plus,
    QrCode,
    Store,
    Wrench,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentQrPassModal from '../components/dashboard/PaymentQrPassModal';
import { RequestTerminationDialog } from './Dialogs/RequestTerminationDialog';
import {
    formatRentalRate,
    formatTerminationReason,
    getStatusClassName,
    getStatusText,
    useStallsData,
} from './handlers/MyStallHandlers';
import type { StallDetails } from './handlers/type';

const breadcrumbs = [
    {
        title: 'My Stall',
        href: '/vendor/my-stall',
    },
];

function MyStall() {
    const stalls = useStallsData();
    const { qr_code, vendor_name } = usePage().props as {
        qr_code?: string | null;
        vendor_name?: string;
    };
    const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [selectedStallForQr, setSelectedStallForQr] =
        useState<StallDetails | null>(null);

    const [isTerminationDialogOpen, setIsTerminationDialogOpen] =
        useState(false);
    const [selectedRentalIdForTermination, setSelectedRentalIdForTermination] =
        useState<number | null>(null);
    const [
        selectedStallNumberForTermination,
        setSelectedStallNumberForTermination,
    ] = useState<string | null>(null);

    // Filter active vs terminated stalls
    const activeStalls = useMemo(() => {
        return (
            stalls?.filter(
                (s) => s.rental_status === 'active' || s.is_active,
            ) || []
        );
    }, [stalls]);

    const terminatedStalls = useMemo(() => {
        return stalls?.filter((s) => s.rental_status === 'terminated') || [];
    }, [stalls]);

    const totalActiveStalls = activeStalls.length;

    // Monthly Rent only calculated for currently active rentals
    const totalMonthlyRent = useMemo(() => {
        return activeStalls.reduce(
            (acc, s) => acc + (Number(s.rental_rate) || 0),
            0,
        );
    }, [activeStalls]);

    // Cumulative Outstanding Balance across active rentals
    const totalOutstandingBalance = useMemo(() => {
        return activeStalls.reduce(
            (acc, s) => acc + (Number(s.outstanding_balance) || 0),
            0,
        );
    }, [activeStalls]);

    return (
        <>
            <Head title="My Stall Workspace" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Master Card Wrapper wrapping both Header & Body */}
                    <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] p-3 sm:p-4 space-y-3 sm:space-y-4 transition-colors duration-300">
                        {/* Page Header */}
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-3 sm:p-4 shadow-sm sm:shadow-[0_2px_8px_rgba(59,130,246,0.12)]">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                        <Store className="w-5 h-5 text-blue-600 dark:text-blue-400" />{' '}
                                        My Stall Workspace
                                    </h1>
                                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                        Overview of active stall rentals, lease
                                        terms, and digital vendor QR passes.
                                    </p>
                                </div>
                                {totalActiveStalls > 0 && (
                                    <span className="px-2.5 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold shadow-xs w-fit">
                                        {totalActiveStalls} Active{' '}
                                        {totalActiveStalls === 1
                                            ? 'Stall'
                                            : 'Stalls'}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Summary Metrics Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {/* Active Stalls Metric */}
                            <div className="relative bg-blue-100/60 dark:bg-blue-950/40 border border-blue-300/90 dark:border-blue-800/80 p-3.5 sm:p-4 rounded-xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500 rounded-t-xl" />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                                        Active Leases
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/60 shadow-2xs shrink-0">
                                        <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <h2 className="text-xl sm:text-2xl font-black font-mono text-blue-950 dark:text-white tracking-tight">
                                        {totalActiveStalls}
                                    </h2>
                                </div>
                                <p className="text-[11px] text-blue-800 dark:text-blue-300 mt-2 flex items-center gap-1.5 font-medium">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />{' '}
                                    {totalActiveStalls === 1
                                        ? '1 active stall assigned'
                                        : `${totalActiveStalls} active stalls assigned`}
                                </p>
                            </div>

                            {/* Total Monthly Rent Metric */}
                            <div className="relative bg-emerald-100/60 dark:bg-emerald-950/40 border border-emerald-300/90 dark:border-emerald-800/80 p-3.5 sm:p-4 rounded-xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl" />
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                                        Total Monthly Rent
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                                        <PhilippinePeso className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <h2 className="text-xl sm:text-2xl font-black font-mono text-emerald-950 dark:text-white tracking-tight">
                                        ₱
                                        {totalMonthlyRent.toLocaleString(
                                            undefined,
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            },
                                        )}
                                    </h2>
                                </div>
                                <p className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-2 flex items-center gap-1.5 font-medium">
                                    <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />{' '}
                                    Cumulative monthly lease commitment
                                </p>
                            </div>

                            {/* Outstanding Balance Metric */}
                            <div
                                className={`relative ${totalOutstandingBalance > 0 ? 'bg-amber-100/60 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-800/80' : 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-300/90 dark:border-emerald-800/80'} p-3.5 sm:p-4 rounded-xl border shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between`}
                            >
                                <div
                                    className={`absolute top-0 left-0 right-0 h-1 ${totalOutstandingBalance > 0 ? 'bg-amber-500' : 'bg-emerald-500'} rounded-t-xl`}
                                />
                                <div className="flex items-center justify-between gap-2">
                                    <span
                                        className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${totalOutstandingBalance > 0 ? 'text-amber-950 dark:text-amber-200' : 'text-emerald-950 dark:text-emerald-200'} truncate`}
                                    >
                                        Outstanding Balance
                                    </span>
                                    <div
                                        className={`p-1 sm:p-1.5 rounded-lg ${totalOutstandingBalance > 0 ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50' : 'bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60'} shadow-2xs shrink-0`}
                                    >
                                        {totalOutstandingBalance > 0 ? (
                                            <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        ) : (
                                            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        )}
                                    </div>
                                </div>
                                <div className="mt-2 flex items-baseline justify-between gap-1">
                                    <h2
                                        className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${totalOutstandingBalance > 0 ? 'text-amber-950 dark:text-amber-300' : 'text-emerald-950 dark:text-emerald-300'}`}
                                    >
                                        ₱
                                        {totalOutstandingBalance.toLocaleString(
                                            undefined,
                                            {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            },
                                        )}
                                    </h2>
                                </div>
                                <p
                                    className={`text-[11px] mt-2 flex items-center gap-1.5 font-medium ${totalOutstandingBalance > 0 ? 'text-amber-800 dark:text-amber-400' : 'text-emerald-800 dark:text-emerald-400'}`}
                                >
                                    {totalOutstandingBalance > 0 ? (
                                        <>
                                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />{' '}
                                            Pending balance across stalls
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />{' '}
                                            All stall rental fees up to date
                                        </>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* View Switcher Tabs */}
                        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('active')}
                                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
                                    activeTab === 'active'
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-emerald-700 dark:hover:text-emerald-400'
                                }`}
                            >
                                <Store size={14} />
                                <span>Active Stalls</span>
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                                        activeTab === 'active'
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                    }`}
                                >
                                    {totalActiveStalls}
                                </span>
                            </button>

                            {terminatedStalls.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('history')}
                                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer active:scale-95 ${
                                        activeTab === 'history'
                                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 hover:text-rose-600 dark:hover:text-rose-400'
                                    }`}
                                >
                                    <History size={14} />
                                    <span>Lease History</span>
                                    <span
                                        className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                                            activeTab === 'history'
                                                ? 'bg-white/20 text-white'
                                                : 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                                        }`}
                                    >
                                        {terminatedStalls.length}
                                    </span>
                                </button>
                            )}
                        </div>

                        {/* Main Content Area */}
                        {activeTab === 'active' ? (
                            activeStalls.length > 0 ? (
                                <div className="space-y-3">
                                    {activeStalls.map((stall) => (
                                        <div
                                            key={stall.stall_id}
                                            className="bg-slate-50 dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 space-y-3 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:border-emerald-400/80 dark:hover:border-emerald-700/80 transition-all"
                                        >
                                            {/* Card Header Band */}
                                            <div className="bg-white dark:bg-[#111622] p-2.5 sm:p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shrink-0">
                                                        <Store size={18} />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight">
                                                                Stall{' '}
                                                                {stall.stall_number ||
                                                                    `#${stall.stall_id}`}
                                                            </h3>
                                                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100/70 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40">
                                                                ID:{' '}
                                                                {stall.stall_id}
                                                            </span>
                                                        </div>
                                                        <p className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                            <span>
                                                                {stall.establishment ||
                                                                    'Public Market'}
                                                            </span>
                                                            {stall.location && (
                                                                <>
                                                                    <span>
                                                                        •
                                                                    </span>
                                                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                    <span>
                                                                        {
                                                                            stall.location
                                                                        }
                                                                    </span>
                                                                </>
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="self-start sm:self-auto">
                                                    <Badge
                                                        className={`inline-flex items-center gap-1.5 ${getStatusClassName(
                                                            stall.rental_status ||
                                                                stall.status ||
                                                                '',
                                                            Boolean(
                                                                stall.is_active,
                                                            ),
                                                        )}`}
                                                    >
                                                        {stall.is_active && (
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                                                        )}
                                                        {getStatusText(
                                                            stall.rental_status ||
                                                                stall.status ||
                                                                '',
                                                            Boolean(
                                                                stall.is_active,
                                                            ),
                                                        )}
                                                    </Badge>
                                                </div>
                                            </div>

                                            {/* Details Metric Grid */}
                                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
                                                {/* Monthly Rent */}
                                                <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-100/60 dark:bg-emerald-950/40 border border-emerald-300/90 dark:border-emerald-800/80 shadow-2xs">
                                                    <div className="flex items-center gap-1.5 text-emerald-950 dark:text-emerald-200 text-[11px] font-bold mb-1">
                                                        <PhilippinePeso
                                                            size={13}
                                                            className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                        />
                                                        <span>
                                                            Monthly Rent
                                                        </span>
                                                    </div>
                                                    <div className="font-bold text-emerald-950 dark:text-emerald-100 font-mono text-xs sm:text-sm">
                                                        {formatRentalRate(
                                                            stall.rental_rate,
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Lease Start */}
                                                <div className="p-2.5 sm:p-3 rounded-xl bg-blue-100/60 dark:bg-blue-950/40 border border-blue-300/90 dark:border-blue-800/80 shadow-2xs">
                                                    <div className="flex items-center gap-1.5 text-blue-950 dark:text-blue-200 text-[11px] font-bold mb-1">
                                                        <Calendar
                                                            size={13}
                                                            className="text-blue-600 dark:text-blue-400 shrink-0"
                                                        />
                                                        <span>Lease Start</span>
                                                    </div>
                                                    <div className="font-bold text-blue-950 dark:text-blue-100 text-xs sm:text-sm font-mono">
                                                        {stall.start_date ||
                                                            'N/A'}
                                                    </div>
                                                </div>

                                                {/* Lease Valid Until */}
                                                <div className="p-2.5 sm:p-3 rounded-xl bg-purple-100/60 dark:bg-purple-950/40 border border-purple-300/90 dark:border-purple-800/80 shadow-2xs">
                                                    <div className="flex items-center gap-1.5 text-purple-950 dark:text-purple-200 text-[11px] font-bold mb-1">
                                                        <Calendar
                                                            size={13}
                                                            className="text-purple-600 dark:text-purple-400 shrink-0"
                                                        />
                                                        <span>Valid Until</span>
                                                    </div>
                                                    <div className="font-bold text-purple-950 dark:text-purple-100 text-xs sm:text-sm font-mono">
                                                        {stall.end_date ||
                                                            'N/A'}
                                                    </div>
                                                </div>

                                                {/* Balance Status */}
                                                <div
                                                    className={`p-2.5 sm:p-3 rounded-xl border shadow-2xs ${
                                                        (stall.outstanding_balance ??
                                                            0) > 0
                                                            ? 'bg-amber-100/60 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-800/80 text-amber-950 dark:text-amber-200'
                                                            : 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-300/90 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-200'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-1.5 text-[11px] font-bold mb-1">
                                                        <PhilippinePeso
                                                            size={13}
                                                            className={
                                                                (stall.outstanding_balance ??
                                                                    0) > 0
                                                                    ? 'text-amber-600 dark:text-amber-400 shrink-0'
                                                                    : 'text-emerald-600 dark:text-emerald-400 shrink-0'
                                                            }
                                                        />
                                                        <span>Balance</span>
                                                    </div>
                                                    <div className="font-bold font-mono text-xs sm:text-sm">
                                                        {(stall.outstanding_balance ??
                                                            0) > 0 ? (
                                                            <span className="text-amber-700 dark:text-amber-300 font-bold">
                                                                ₱
                                                                {(
                                                                    stall.outstanding_balance ??
                                                                    0
                                                                ).toLocaleString(
                                                                    undefined,
                                                                    {
                                                                        minimumFractionDigits: 2,
                                                                        maximumFractionDigits: 2,
                                                                    },
                                                                )}
                                                            </span>
                                                        ) : (
                                                            <span className="text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                                                                <CheckCircle2
                                                                    size={13}
                                                                    className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                                />
                                                                Settled (₱0.00)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Rejection Notice Banner if previous termination request was rejected */}
                                            {stall.termination_request_status ===
                                                'rejected' &&
                                                stall.termination_request_rejection_reason && (
                                                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 text-xs text-rose-900 dark:text-rose-200 shadow-2xs">
                                                        <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                                        <div className="space-y-0.5">
                                                            <p className="font-bold text-rose-950 dark:text-rose-100">
                                                                Termination
                                                                Request Rejected
                                                                by Market
                                                                Supervisor
                                                            </p>
                                                            <p className="text-rose-800 dark:text-rose-300 leading-relaxed">
                                                                {
                                                                    stall.termination_request_rejection_reason
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                            {/* Action Toolbar */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
                                                <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded-md border border-slate-200/70 dark:border-slate-700/60 w-fit">
                                                    <Hash
                                                        size={12}
                                                        className="text-slate-500 shrink-0"
                                                    />
                                                    <span>Agreement Ref:</span>
                                                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                                                        MEEDO-STALL-
                                                        {stall.stall_number}
                                                    </span>
                                                </div>

                                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                                                    {stall.termination_request_status ===
                                                    'pending' ? (
                                                        <span className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 min-h-[44px] sm:min-h-[38px]">
                                                            <Clock className="w-3.5 h-3.5 mr-1" />
                                                            Termination Pending
                                                        </span>
                                                    ) : (
                                                        stall.rental_id && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-full sm:w-auto text-xs text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/20 hover:bg-red-600 hover:text-white hover:border-red-600 dark:hover:bg-red-600 dark:hover:text-white dark:hover:border-red-600 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 cursor-pointer min-h-[44px] sm:min-h-[38px] justify-center rounded-xl font-semibold"
                                                                onClick={() => {
                                                                    setSelectedRentalIdForTermination(
                                                                        stall.rental_id!,
                                                                    );
                                                                    setSelectedStallNumberForTermination(
                                                                        stall.stall_number ||
                                                                            null,
                                                                    );
                                                                    setIsTerminationDialogOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                            >
                                                                Request Contract
                                                                Termination
                                                            </Button>
                                                        )
                                                    )}

                                                    {stall.stall_id && (
                                                        <Link
                                                            href={`/vendor/maintenance-tickets?action=report&stall_id=${stall.stall_id}`}
                                                            className="w-full sm:w-auto inline-block"
                                                        >
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="w-full sm:w-auto text-xs text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 hover:bg-amber-500 hover:text-white hover:border-amber-500 dark:hover:bg-amber-500 dark:hover:text-white dark:hover:border-amber-500 gap-1.5 cursor-pointer min-h-[44px] sm:min-h-[38px] justify-center font-semibold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200"
                                                            >
                                                                <Wrench
                                                                    size={14}
                                                                />
                                                                Report Issue
                                                            </Button>
                                                        </Link>
                                                    )}

                                                    {qr_code &&
                                                        stall.stall_id && (
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                className="w-full sm:w-auto text-xs bg-blue-600 hover:bg-blue-700 text-white gap-1.5 cursor-pointer min-h-[44px] sm:min-h-[38px] justify-center font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200"
                                                                onClick={() => {
                                                                    setSelectedStallForQr(
                                                                        stall,
                                                                    );
                                                                    setIsQrModalOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                            >
                                                                <QrCode
                                                                    size={14}
                                                                />
                                                                Show QR Code
                                                            </Button>
                                                        )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                /* Clean Tinted Empty State for Active Stalls */
                                <div className="bg-slate-50 dark:bg-[#161C2A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-10 text-center shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                                    <div className="max-w-md mx-auto flex flex-col items-center">
                                        <div className="h-12 w-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900 flex items-center justify-center mb-3.5 shrink-0 shadow-2xs">
                                            <Store className="h-6 w-6" />
                                        </div>

                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                                            No Active Stall Assigned Yet
                                        </h3>
                                        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                            You don't have an active stall
                                            rental contract at the moment.
                                            Browse available stalls or submit a
                                            rental application to get started.
                                        </p>

                                        <div className="mt-5 w-full sm:w-auto">
                                            <Link
                                                href="/vendor/rental-application"
                                                className="w-full sm:w-auto block"
                                            >
                                                <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-lg gap-2 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 min-h-[42px] justify-center">
                                                    <Plus className="w-4 h-4 shrink-0" />
                                                    <span>
                                                        Apply for Stall Rental
                                                    </span>
                                                    <ArrowRight className="w-4 h-4 shrink-0" />
                                                </Button>
                                            </Link>
                                        </div>

                                        <div className="mt-6 sm:mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-left">
                                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                                                <div className="p-1 rounded-md bg-blue-600 text-white mt-0.5 shrink-0">
                                                    <FileText className="w-3.5 h-3.5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                                                        1. Application Form
                                                    </h4>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                        Fill personal & business
                                                        details
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                                                <div className="p-1 rounded-md bg-blue-600 text-white mt-0.5 shrink-0">
                                                    <Store className="w-3.5 h-3.5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                                                        2. Stall Selection
                                                    </h4>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                        Select an available
                                                        market stall
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
                                                <div className="p-1 rounded-md bg-emerald-600 text-white mt-0.5 shrink-0">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                                                        3. Review & Submit
                                                    </h4>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                                        Verify details & await
                                                        approval
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        ) : (
                            /* Lease History / Terminated Leases Tab (Red Theme) */
                            <div className="space-y-3">
                                {terminatedStalls.map((stall) => (
                                    <div
                                        key={stall.rental_id || stall.stall_id}
                                        className="bg-slate-50 dark:bg-[#1a1317] border border-rose-200/70 dark:border-rose-900/50 rounded-xl p-3 sm:p-4 space-y-3 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
                                    >
                                        {/* Card Header Band */}
                                        <div className="bg-white dark:bg-[#111622] p-2.5 sm:p-3 rounded-lg border border-rose-200/60 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200/70 dark:border-rose-900/50 shrink-0">
                                                    <Archive size={18} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight">
                                                            Stall{' '}
                                                            {stall.stall_number ||
                                                                `#${stall.stall_id}`}
                                                        </h3>
                                                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-100/60 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/50 dark:border-rose-900/40">
                                                            ID: {stall.stall_id}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span>
                                                            {stall.establishment ||
                                                                'Public Market'}
                                                        </span>
                                                        {stall.location && (
                                                            <>
                                                                <span>•</span>
                                                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                <span>
                                                                    {
                                                                        stall.location
                                                                    }
                                                                </span>
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="self-start sm:self-auto">
                                                <Badge className="bg-red-500/15 text-red-700 border-red-500/30 dark:bg-red-500/20 dark:text-red-300 dark:border-red-500/40 font-semibold shadow-2xs">
                                                    Terminated / Closed
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Termination Reason & Audit Banner in Rose/Red Theme */}
                                        <div className="p-3 rounded-lg bg-rose-100/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                            <div className="flex items-start gap-2 text-rose-950 dark:text-rose-200">
                                                <Info
                                                    size={15}
                                                    className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                                                />
                                                <div>
                                                    <span className="font-semibold text-rose-900 dark:text-rose-300">
                                                        Termination Ground:{' '}
                                                    </span>
                                                    <span className="font-medium text-rose-800 dark:text-rose-200">
                                                        {formatTerminationReason(
                                                            stall.termination_reason,
                                                        )}
                                                    </span>
                                                    {stall.termination_notes && (
                                                        <p className="text-[11px] text-rose-700/90 dark:text-rose-300/80 mt-0.5 italic">
                                                            "
                                                            {
                                                                stall.termination_notes
                                                            }
                                                            "
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {stall.terminated_at && (
                                                <div className="flex items-center gap-1.5 text-[11px] text-rose-800 dark:text-rose-200 bg-rose-200/60 dark:bg-rose-900/60 border border-rose-300/60 dark:border-rose-800/60 px-2.5 py-1 rounded-md font-medium shrink-0">
                                                    <Calendar size={12} />
                                                    <span>
                                                        Closed on{' '}
                                                        {stall.terminated_at}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Historical Details Metric Grid */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                                            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 shadow-2xs">
                                                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">
                                                    Past Monthly Rate
                                                </span>
                                                <span className="font-bold text-slate-900 dark:text-white font-mono text-xs sm:text-sm">
                                                    {formatRentalRate(
                                                        stall.rental_rate,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="p-2.5 sm:p-3 rounded-xl bg-blue-100/60 dark:bg-blue-950/40 border border-blue-300/80 dark:border-blue-900/60 shadow-2xs">
                                                <span className="text-[10px] text-blue-950 dark:text-blue-200 block font-medium">
                                                    Lease Period
                                                </span>
                                                <span className="font-semibold text-blue-950 dark:text-blue-100 text-xs">
                                                    {stall.start_date} –{' '}
                                                    {stall.end_date}
                                                </span>
                                            </div>

                                            <div className="p-2.5 sm:p-3 rounded-xl bg-rose-100/60 dark:bg-rose-950/40 border border-rose-300/80 dark:border-rose-900/60 shadow-2xs col-span-2 sm:col-span-1">
                                                <span className="text-[10px] text-rose-950 dark:text-rose-200 block font-medium">
                                                    Contract Status
                                                </span>
                                                <span className="font-semibold text-rose-800 dark:text-rose-200 text-xs flex items-center gap-1">
                                                    <CheckCircle2
                                                        size={12}
                                                        className="text-rose-600 dark:text-rose-400 shrink-0"
                                                    />
                                                    Archived in System
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <RequestTerminationDialog
                isOpen={isTerminationDialogOpen}
                onClose={() => setIsTerminationDialogOpen(false)}
                rentalId={selectedRentalIdForTermination}
                stallNumber={selectedStallNumberForTermination}
                establishmentName={
                    activeStalls.find(
                        (s) => s.rental_id === selectedRentalIdForTermination,
                    )?.establishment
                }
                monthlyRent={
                    activeStalls.find(
                        (s) => s.rental_id === selectedRentalIdForTermination,
                    )?.rental_rate
                }
            />

            {/* QR Pass Template Modal */}
            <PaymentQrPassModal
                open={isQrModalOpen}
                onOpenChange={setIsQrModalOpen}
                qrCodeUrl={qr_code}
                vendor={{
                    first_name: vendor_name?.split(' ')[0] || 'Vendor',
                    last_name: vendor_name?.split(' ').slice(1).join(' ') || '',
                }}
                statusDetails={{
                    stall_number: selectedStallForQr?.stall_number
                        ? String(selectedStallForQr.stall_number)
                        : undefined,
                    establishment_name: selectedStallForQr?.establishment,
                    section_name: selectedStallForQr?.location,
                    rental_status: selectedStallForQr?.rental_status,
                }}
                userFirstName={vendor_name?.split(' ')[0] || 'Vendor'}
            />
        </>
    );
}

MyStall.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default MyStall;
