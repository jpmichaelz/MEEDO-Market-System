import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    Archive,
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    FileWarning,
    History,
    Info,
    MapPin,
    PhilippinePeso,
    Plus,
    QrCode,
    ShieldAlert,
    Store,
    Wrench,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentQrPassModal from '../components/dashboard/PaymentQrPassModal';
import { DelinquencyWarningModal } from './Dialogs/DelinquencyWarningModal';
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

    const criticalStall = useMemo(() => {
        return (
            activeStalls.find((s) => (s.overdue_bills_count ?? 0) >= 3) ||
            activeStalls.find((s) => (s.overdue_bills_count ?? 0) > 0) ||
            null
        );
    }, [activeStalls]);

    const isKickOverall = activeStalls.some(
        (s) => (s.overdue_bills_count ?? 0) >= 3,
    );
    const isDelinquentOverall = activeStalls.some(
        (s) => (s.overdue_bills_count ?? 0) > 0,
    );

    const [isWarningModalOpen, setIsWarningModalOpen] = useState(() => {
        return Boolean(criticalStall);
    });
    const [selectedStallForWarning, setSelectedStallForWarning] =
        useState<StallDetails | null>(criticalStall);

    return (
        <>
            <Head title="My Stall Workspace" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Master Card Wrapper wrapping both Header & Body */}
                    <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/90 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] p-3 sm:p-4 space-y-3 sm:space-y-4 transition-colors duration-300">
                        {/* Page Header (Clean, unboxed, responsive) */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-2 border-b border-slate-200/80 dark:border-zinc-800">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 sm:gap-2.5">
                                    <div className="p-1.5 sm:p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 shadow-2xs shrink-0">
                                        <Store className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <h1 className="text-base sm:text-xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                                        My Stall Workspace
                                    </h1>
                                </div>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-zinc-400 mt-0.5 sm:mt-1 font-medium truncate sm:whitespace-normal">
                                    Overview of active stall rentals, lease
                                    terms, maintenance requests, and digital
                                    payment QR passes.
                                </p>
                            </div>
                            {totalActiveStalls > 0 && (
                                <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 font-bold px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs shadow-2xs self-start sm:self-auto rounded-full shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse mr-1 sm:mr-1.5" />
                                    {totalActiveStalls}{' '}
                                    <span className="hidden sm:inline">
                                        Active
                                    </span>{' '}
                                    {totalActiveStalls === 1
                                        ? 'Stall'
                                        : 'Stalls'}
                                </Badge>
                            )}
                        </div>

                        {/* Summary Metrics Grid (Compact 3-col KPI strip on mobile, elevated bg-300) */}
                        <div className="grid grid-cols-3 gap-1.5 sm:gap-3.5">
                            {/* Active Stalls Metric */}
                            <div className="relative bg-blue-300/35 hover:bg-blue-300/50 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 border border-blue-400 dark:border-blue-700/60 p-2 sm:p-4 rounded-xl sm:rounded-2xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[72px] sm:min-h-[96px]">
                                <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-blue-600 rounded-t-xl sm:rounded-t-2xl" />
                                <div className="flex items-center justify-between gap-1 sm:gap-2">
                                    <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                                        <span className="sm:hidden">
                                            Active
                                        </span>
                                        <span className="hidden sm:inline">
                                            Active Leases
                                        </span>
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/60 shadow-2xs shrink-0">
                                        <Store className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                                    <h2 className="text-sm xs:text-base sm:text-2xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
                                        {totalActiveStalls}
                                    </h2>
                                </div>
                                <p className="hidden sm:flex text-[11px] text-blue-800 dark:text-blue-300 mt-1.5 items-center gap-1.5 font-medium truncate">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                    {totalActiveStalls === 1
                                        ? '1 active stall assigned'
                                        : `${totalActiveStalls} active stalls assigned`}
                                </p>
                            </div>

                            {/* Total Monthly Rent Metric */}
                            <div className="relative bg-emerald-300/35 hover:bg-emerald-300/50 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 border border-emerald-400 dark:border-emerald-700/60 p-2 sm:p-4 rounded-xl sm:rounded-2xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[72px] sm:min-h-[96px]">
                                <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-emerald-600 rounded-t-xl sm:rounded-t-2xl" />
                                <div className="flex items-center justify-between gap-1 sm:gap-2">
                                    <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                                        <span className="sm:hidden">Rent</span>
                                        <span className="hidden sm:inline">
                                            Total Monthly Rent
                                        </span>
                                    </span>
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                                        <PhilippinePeso className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </div>
                                </div>
                                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                                    <h2 className="text-xs xs:text-sm sm:text-2xl font-black font-mono text-slate-900 dark:text-white tracking-tight truncate">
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
                                <p className="hidden sm:flex text-[11px] text-emerald-800 dark:text-emerald-300 mt-1.5 items-center gap-1.5 font-medium truncate">
                                    <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    Cumulative monthly lease commitment
                                </p>
                            </div>

                            {/* Outstanding Balance Metric */}
                            <div
                                className={`relative ${
                                    isKickOverall
                                        ? 'bg-rose-300/35 hover:bg-rose-300/50 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 border-rose-400 dark:border-rose-700/60'
                                        : totalOutstandingBalance > 0
                                          ? 'bg-amber-300/35 hover:bg-amber-300/50 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 border-amber-400 dark:border-amber-700/60'
                                          : 'bg-slate-200/60 hover:bg-slate-200/80 dark:bg-zinc-800/60 dark:hover:bg-zinc-800/80 border-slate-300/80 dark:border-zinc-700/60'
                                } p-2 sm:p-4 rounded-xl sm:rounded-2xl border shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[72px] sm:min-h-[96px]`}
                            >
                                <div
                                    className={`absolute top-0 left-0 right-0 h-1 sm:h-1.5 ${
                                        isKickOverall
                                            ? 'bg-rose-600'
                                            : totalOutstandingBalance > 0
                                              ? 'bg-amber-500'
                                              : 'bg-slate-400 dark:bg-zinc-600'
                                    } rounded-t-xl sm:rounded-t-2xl`}
                                />
                                <div className="flex items-center justify-between gap-1 sm:gap-2">
                                    <span
                                        className={`text-[9px] xs:text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                                            isKickOverall
                                                ? 'text-rose-950 dark:text-rose-200'
                                                : totalOutstandingBalance > 0
                                                  ? 'text-amber-950 dark:text-amber-200'
                                                  : 'text-slate-800 dark:text-slate-200'
                                        } truncate`}
                                    >
                                        <span className="sm:hidden">
                                            Balance
                                        </span>
                                        <span className="hidden sm:inline">
                                            Outstanding Balance
                                        </span>
                                    </span>
                                    <div
                                        className={`p-1 sm:p-1.5 rounded-lg ${
                                            isKickOverall
                                                ? 'bg-rose-200/90 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300/80 dark:border-rose-800/60'
                                                : totalOutstandingBalance > 0
                                                  ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50'
                                                  : 'bg-slate-300/70 dark:bg-zinc-700/60 text-slate-700 dark:text-slate-300 border border-slate-400/60 dark:border-zinc-600/60'
                                        } shadow-2xs shrink-0`}
                                    >
                                        {isKickOverall ? (
                                            <ShieldAlert className="w-3 h-3 sm:w-4 sm:h-4 text-rose-700 dark:text-rose-300" />
                                        ) : totalOutstandingBalance > 0 ? (
                                            <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-amber-700 dark:text-amber-300" />
                                        ) : (
                                            <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
                                        )}
                                    </div>
                                </div>
                                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                                    <h2
                                        className={`text-xs xs:text-sm sm:text-2xl font-black font-mono tracking-tight truncate ${
                                            isKickOverall
                                                ? 'text-rose-950 dark:text-rose-300'
                                                : totalOutstandingBalance > 0
                                                  ? 'text-amber-950 dark:text-amber-300'
                                                  : 'text-slate-900 dark:text-white'
                                        }`}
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
                                    className={`hidden sm:flex text-[11px] mt-1.5 items-center gap-1.5 font-medium truncate ${
                                        isKickOverall
                                            ? 'text-rose-800 dark:text-rose-400'
                                            : totalOutstandingBalance > 0
                                              ? 'text-amber-800 dark:text-amber-400'
                                              : 'text-slate-600 dark:text-slate-400'
                                    }`}
                                >
                                    {isKickOverall ? (
                                        <>
                                            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                                            3+ Months Overdue • Kick Notice
                                        </>
                                    ) : totalOutstandingBalance > 0 ? (
                                        <>
                                            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                            Pending balance across stalls
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                            All stall rental fees up to date
                                        </>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* View Switcher Tabs */}
                        <div className="flex items-center gap-2 border-b border-slate-200/90 dark:border-zinc-800 pb-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab('active')}
                                className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 ${
                                    activeTab === 'active'
                                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                                        : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-200/70 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                <Store size={14} />
                                <span>Active Stalls</span>
                                <span
                                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                        activeTab === 'active'
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-200 dark:bg-zinc-700 text-slate-700 dark:text-slate-300'
                                    }`}
                                >
                                    {totalActiveStalls}
                                </span>
                            </button>

                            {terminatedStalls.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('history')}
                                    className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer active:scale-95 ${
                                        activeTab === 'history'
                                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                                            : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-200/70 dark:hover:bg-zinc-800 hover:text-rose-600 dark:hover:text-rose-400'
                                    }`}
                                >
                                    <History size={14} />
                                    <span>Lease History</span>
                                    <span
                                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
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
                                <div className="space-y-3 sm:space-y-4">
                                    {activeStalls.map((stall) => {
                                        const overdueCount =
                                            stall.overdue_bills_count ?? 0;
                                        const stage =
                                            stall.overdue_stage ||
                                            (overdueCount >= 3
                                                ? 'kick'
                                                : overdueCount === 2
                                                  ? 'violation'
                                                  : overdueCount === 1
                                                    ? 'warning'
                                                    : 'current');
                                        const isKickStall = stage === 'kick';
                                        const isViolationStall =
                                            stage === 'violation';
                                        const isWarningStall =
                                            stage === 'warning';
                                        const isDelinquentStall =
                                            overdueCount > 0;

                                        return (
                                            <div
                                                key={stall.stall_id}
                                                className={`relative bg-white dark:bg-zinc-900 border rounded-xl sm:rounded-2xl p-3 sm:p-5.5 shadow-md sm:shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-lg transition-all duration-200 overflow-hidden space-y-3 sm:space-y-4 ${
                                                    isKickStall
                                                        ? 'border-rose-400 dark:border-rose-800/80 bg-rose-50/20 dark:bg-rose-950/15 ring-1 ring-rose-500/20'
                                                        : isViolationStall
                                                          ? 'border-orange-300 dark:border-orange-800/70 bg-orange-50/20 dark:bg-orange-950/10'
                                                          : isWarningStall
                                                            ? 'border-amber-300 dark:border-amber-800/60'
                                                            : 'border-slate-200/90 dark:border-zinc-800'
                                                }`}
                                            >
                                                {/* Top Accent Gradient Line */}
                                                <div
                                                    className={`absolute top-0 left-0 right-0 h-1 sm:h-1.5 rounded-t-xl sm:rounded-t-2xl ${
                                                        isKickStall
                                                            ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700'
                                                            : isViolationStall
                                                              ? 'bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600'
                                                              : isWarningStall
                                                                ? 'bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500'
                                                                : 'bg-gradient-to-r from-blue-600 via-emerald-500 to-teal-500'
                                                    }`}
                                                />

                                                {/* Header Row (Top-pinned badge, mobile-first alignment) */}
                                                <div className="flex items-start justify-between gap-2 pt-1">
                                                    <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                                                        <div
                                                            className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl border shrink-0 shadow-2xs mt-0.5 sm:mt-0 ${
                                                                isKickStall
                                                                    ? 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900'
                                                                    : isViolationStall
                                                                      ? 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-900'
                                                                      : 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border-blue-200/80 dark:border-blue-900/60'
                                                            }`}
                                                        >
                                                            <Store className="w-4 h-4 sm:w-[22px] sm:h-[22px]" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                                                <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-lg tracking-tight">
                                                                    Stall #
                                                                    {stall.stall_number ||
                                                                        stall.stall_id}
                                                                </h3>
                                                                <span className="text-[9px] sm:text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700">
                                                                    ID:{' '}
                                                                    {
                                                                        stall.stall_id
                                                                    }
                                                                </span>
                                                            </div>
                                                            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1 sm:gap-1.5 mt-0.5 flex-wrap">
                                                                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                <span className="truncate max-w-[120px] sm:max-w-none">
                                                                    {stall.establishment ||
                                                                        'Public Market'}
                                                                </span>
                                                                {stall.location && (
                                                                    <>
                                                                        <span>
                                                                            •
                                                                        </span>
                                                                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                        <span className="truncate max-w-[100px] sm:max-w-none">
                                                                            {
                                                                                stall.location
                                                                            }
                                                                        </span>
                                                                    </>
                                                                )}
                                                                <span className="hidden sm:inline">
                                                                    •
                                                                </span>
                                                                <span className="hidden sm:inline font-mono text-slate-600 dark:text-zinc-400">
                                                                    MEEDO-STALL-
                                                                    {
                                                                        stall.stall_number
                                                                    }
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="shrink-0">
                                                        <Badge
                                                            className={`inline-flex items-center gap-1 px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-bold rounded-full ${getStatusClassName(
                                                                stall.rental_status ||
                                                                    stall.status ||
                                                                    '',
                                                                Boolean(
                                                                    stall.is_active,
                                                                ),
                                                                stall.overdue_stage,
                                                            )}`}
                                                        >
                                                            {stall.is_active &&
                                                                !isDelinquentStall && (
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                                                                )}
                                                            {isKickStall && (
                                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 dark:bg-rose-400 animate-ping mr-0.5" />
                                                            )}
                                                            {getStatusText(
                                                                stall.rental_status ||
                                                                    stall.status ||
                                                                    '',
                                                                Boolean(
                                                                    stall.is_active,
                                                                ),
                                                                stall.overdue_stage,
                                                            )}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                {/* Details Metric Grid (Clean 2x2 on mobile, 4-col on desktop) */}
                                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-xs">
                                                    {/* Tile 1: Monthly Rent */}
                                                    <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs flex flex-col justify-between">
                                                        <div className="flex items-center gap-1 sm:gap-1.5 text-slate-500 dark:text-zinc-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                            <PhilippinePeso
                                                                size={12}
                                                                className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                            />
                                                            <span className="truncate">
                                                                Monthly Rent
                                                            </span>
                                                        </div>
                                                        <div className="font-black text-slate-900 dark:text-white font-mono text-xs sm:text-base truncate">
                                                            {formatRentalRate(
                                                                stall.rental_rate,
                                                            )}
                                                        </div>
                                                        <span className="hidden sm:block text-[10px] text-slate-500 dark:text-zinc-400 mt-1 font-medium truncate">
                                                            Base monthly lease
                                                            fee
                                                        </span>
                                                    </div>

                                                    {/* Tile 2: Lease Start */}
                                                    <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs flex flex-col justify-between">
                                                        <div className="flex items-center gap-1 sm:gap-1.5 text-slate-500 dark:text-zinc-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                            <Calendar
                                                                size={12}
                                                                className="text-blue-600 dark:text-blue-400 shrink-0"
                                                            />
                                                            <span className="truncate">
                                                                Lease Start
                                                            </span>
                                                        </div>
                                                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm font-mono truncate">
                                                            {stall.start_date ||
                                                                'N/A'}
                                                        </div>
                                                        <span className="hidden sm:block text-[10px] text-slate-500 dark:text-zinc-400 mt-1 font-medium truncate">
                                                            Commencement date
                                                        </span>
                                                    </div>

                                                    {/* Tile 3: Valid Until */}
                                                    <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs flex flex-col justify-between">
                                                        <div className="flex items-center gap-1 sm:gap-1.5 text-slate-500 dark:text-zinc-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                            <Clock
                                                                size={12}
                                                                className="text-purple-600 dark:text-purple-400 shrink-0"
                                                            />
                                                            <span className="truncate">
                                                                Valid Until
                                                            </span>
                                                        </div>
                                                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm font-mono truncate">
                                                            {stall.end_date ||
                                                                'N/A'}
                                                        </div>
                                                        <span className="hidden sm:block text-[10px] text-slate-500 dark:text-zinc-400 mt-1 font-medium truncate">
                                                            Contract expiration
                                                        </span>
                                                    </div>

                                                    {/* Tile 4: Balance Status */}
                                                    <div
                                                        className={`p-2.5 sm:p-3 rounded-xl border shadow-2xs flex flex-col justify-between ${
                                                            isKickStall
                                                                ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-300 dark:border-rose-900/60 text-rose-950 dark:text-rose-200'
                                                                : (stall.outstanding_balance ??
                                                                        0) > 0
                                                                  ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-950 dark:text-amber-200'
                                                                  : 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 text-emerald-950 dark:text-emerald-200'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                            <PhilippinePeso
                                                                size={12}
                                                                className={
                                                                    isKickStall
                                                                        ? 'text-rose-600 dark:text-rose-400 shrink-0'
                                                                        : (stall.outstanding_balance ??
                                                                                0) >
                                                                            0
                                                                          ? 'text-amber-600 dark:text-amber-400 shrink-0'
                                                                          : 'text-emerald-600 dark:text-emerald-400 shrink-0'
                                                                }
                                                            />
                                                            <span className="truncate">
                                                                Account Balance
                                                            </span>
                                                        </div>
                                                        <div className="font-black font-mono text-xs sm:text-base truncate">
                                                            {(stall.outstanding_balance ??
                                                                0) > 0 ? (
                                                                <span
                                                                    className={
                                                                        isKickStall
                                                                            ? 'text-rose-700 dark:text-rose-300'
                                                                            : 'text-amber-700 dark:text-amber-300'
                                                                    }
                                                                >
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
                                                                <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                                                    <CheckCircle2
                                                                        size={
                                                                            13
                                                                        }
                                                                        className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                                    />
                                                                    ₱0.00
                                                                    Settled
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span
                                                            className={`hidden sm:block text-[10px] mt-1 font-medium truncate ${
                                                                isKickStall
                                                                    ? 'text-rose-700 dark:text-rose-400 font-bold'
                                                                    : isViolationStall
                                                                      ? 'text-orange-700 dark:text-orange-400 font-semibold'
                                                                      : (stall.outstanding_balance ??
                                                                              0) >
                                                                          0
                                                                        ? 'text-amber-700 dark:text-amber-400'
                                                                        : 'text-emerald-700 dark:text-emerald-400'
                                                            }`}
                                                        >
                                                            {isKickStall
                                                                ? '3 Months Overdue (Kick Issue)'
                                                                : isViolationStall
                                                                  ? '2 Months Overdue (Violation)'
                                                                  : isWarningStall
                                                                    ? '1 Month Overdue (Grace Period)'
                                                                    : (stall.outstanding_balance ??
                                                                            0) >
                                                                        0
                                                                      ? 'Unpaid balance'
                                                                      : 'All payments current'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Delinquency / Kick Policy Warning Banner */}
                                                {isDelinquentStall && (
                                                    <div
                                                        className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs ${
                                                            isKickStall
                                                                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100'
                                                                : isViolationStall
                                                                  ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-800 text-orange-950 dark:text-orange-100'
                                                                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100'
                                                        }`}
                                                    >
                                                        <div className="flex items-start gap-2.5 min-w-0">
                                                            {isKickStall ? (
                                                                <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                                            ) : isViolationStall ? (
                                                                <FileWarning className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                                                            ) : (
                                                                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                                            )}
                                                            <div className="space-y-0.5 min-w-0">
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="font-black text-xs sm:text-sm">
                                                                        {isKickStall
                                                                            ? 'CRITICAL: Kick Policy Notice (3 Months Overdue)'
                                                                            : isViolationStall
                                                                              ? 'Formal Violation: 2 Months Overdue'
                                                                              : 'First Warning Notice: 1 Month Overdue'}
                                                                    </span>
                                                                    <span
                                                                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                                                            isKickStall
                                                                                ? 'bg-rose-200 text-rose-900 border-rose-300 dark:bg-rose-900 dark:text-rose-200'
                                                                                : isViolationStall
                                                                                  ? 'bg-orange-200 text-orange-900 border-orange-300 dark:bg-orange-900 dark:text-orange-200'
                                                                                  : 'bg-amber-200 text-amber-900 border-amber-300 dark:bg-amber-900 dark:text-amber-200'
                                                                        }`}
                                                                    >
                                                                        ₱
                                                                        {(
                                                                            stall.overdue_balance ??
                                                                            stall.outstanding_balance ??
                                                                            0
                                                                        ).toLocaleString(
                                                                            undefined,
                                                                            {
                                                                                minimumFractionDigits: 2,
                                                                            },
                                                                        )}{' '}
                                                                        Total
                                                                        Due
                                                                    </span>
                                                                </div>
                                                                <p className="text-[11px] leading-relaxed opacity-90">
                                                                    {isKickStall
                                                                        ? 'Under MEEDO Market Guidelines, missing 3 payments triggers immediate contract cancellation and permanent blacklisting. Visit the MEEDO Office immediately.'
                                                                        : isViolationStall
                                                                          ? 'Missing 2 consecutive payments is a formal violation. You must meet with the Market Supervisor in person to establish a settlement plan.'
                                                                          : 'Payment is past due. You have a 5-day grace period to settle your account without further penalty.'}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center w-full sm:w-auto">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedStallForWarning(
                                                                        stall,
                                                                    );
                                                                    setIsWarningModalOpen(
                                                                        true,
                                                                    );
                                                                }}
                                                                className={`flex-1 sm:flex-none text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                                                                    isKickStall
                                                                        ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600 shadow-rose-600/20'
                                                                        : isViolationStall
                                                                          ? 'bg-orange-600 hover:bg-orange-700 text-white border-orange-600 shadow-orange-600/20'
                                                                          : 'bg-amber-600 hover:bg-amber-700 text-white border-amber-600 shadow-amber-600/20'
                                                                }`}
                                                            >
                                                                View Notice
                                                                Details
                                                            </button>
                                                            <Link
                                                                href="/vendor/billing"
                                                                className="flex-1 sm:flex-none text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-colors inline-flex items-center justify-center gap-1"
                                                            >
                                                                <span>
                                                                    Bills
                                                                </span>
                                                                <ArrowRight className="w-3 h-3" />
                                                            </Link>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Rejection Notice Banner */}
                                                {stall.termination_request_status ===
                                                    'rejected' &&
                                                    stall.termination_request_rejection_reason && (
                                                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2.5 text-xs text-rose-900 dark:text-rose-200 shadow-2xs">
                                                            <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                                            <div className="space-y-0.5">
                                                                <p className="font-bold text-rose-950 dark:text-rose-100">
                                                                    Termination
                                                                    Request
                                                                    Rejected by
                                                                    Market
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

                                                {/* Action Toolbar (Thumb ergonomics: Primary actions top/side-by-side, destructive at bottom) */}
                                                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                                                    {/* Left/Bottom: Destructive / Low-frequency action */}
                                                    <div className="w-full sm:w-auto text-center sm:text-left">
                                                        {stall.termination_request_status ===
                                                        'pending' ? (
                                                            <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50 w-full sm:w-auto">
                                                                <Clock className="w-3.5 h-3.5" />
                                                                Termination
                                                                Pending Review
                                                            </span>
                                                        ) : (
                                                            stall.rental_id && (
                                                                <button
                                                                    type="button"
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
                                                                    className="text-xs font-medium text-slate-400 hover:text-red-600 dark:text-zinc-500 dark:hover:text-red-400 transition-colors py-1.5 px-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
                                                                >
                                                                    Request
                                                                    Contract
                                                                    Termination
                                                                </button>
                                                            )
                                                        )}
                                                    </div>

                                                    {/* Right/Top: Operational Actions (50/50 split on phone for effortless thumb tap) */}
                                                    <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                                                        {stall.stall_id && (
                                                            <Link
                                                                href={`/vendor/maintenance-tickets?action=report&stall_id=${stall.stall_id}`}
                                                                className="w-full sm:w-auto block"
                                                            >
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    className="w-full sm:w-auto h-10 sm:h-9 px-3 sm:px-3.5 text-xs font-semibold rounded-xl border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all justify-center"
                                                                >
                                                                    <Wrench
                                                                        size={
                                                                            14
                                                                        }
                                                                        className="text-amber-600 dark:text-amber-400"
                                                                    />
                                                                    <span>
                                                                        Report
                                                                        Issue
                                                                    </span>
                                                                </Button>
                                                            </Link>
                                                        )}

                                                        {qr_code &&
                                                            stall.stall_id && (
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    className="w-full sm:w-auto h-10 sm:h-9 px-3 sm:px-4 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white gap-1.5 sm:gap-2 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all cursor-pointer justify-center"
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
                                                                        size={
                                                                            15
                                                                        }
                                                                    />
                                                                    <span>
                                                                        Show QR
                                                                        Pass
                                                                    </span>
                                                                </Button>
                                                            )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                /* Clean Empty State for Active Stalls */
                                <div className="bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-2xl p-6 sm:p-12 text-center shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                                    <div className="max-w-md mx-auto flex flex-col items-center">
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 flex items-center justify-center mb-3 sm:mb-4 shadow-2xs">
                                            <Store className="h-6 w-6 sm:h-7 sm:w-7" />
                                        </div>

                                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                                            No Active Stall Assigned Yet
                                        </h3>
                                        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                                            You don't have an active stall
                                            rental contract at the moment.
                                            Browse available stalls or submit a
                                            rental application to get started.
                                        </p>

                                        <div className="mt-5 sm:mt-6 w-full sm:w-auto">
                                            <Link
                                                href="/vendor/rental-application"
                                                className="w-full sm:w-auto block"
                                            >
                                                <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl gap-2 cursor-pointer shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-200 min-h-[42px] justify-center">
                                                    <Plus className="w-4 h-4 shrink-0" />
                                                    <span>
                                                        Apply for Stall Rental
                                                    </span>
                                                    <ArrowRight className="w-4 h-4 shrink-0" />
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            )
                        ) : (
                            /* Lease History / Terminated Leases Tab */
                            <div className="space-y-3 sm:space-y-4">
                                {terminatedStalls.map((stall) => (
                                    <div
                                        key={stall.rental_id || stall.stall_id}
                                        className="relative bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 rounded-xl sm:rounded-2xl p-3 sm:p-5.5 shadow-md overflow-hidden space-y-3 sm:space-y-4"
                                    >
                                        {/* Top Accent Line */}
                                        <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-rose-500 rounded-t-xl sm:rounded-t-2xl" />

                                        {/* Header Row */}
                                        <div className="flex items-start justify-between gap-2 pt-1">
                                            <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                                                <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60 shrink-0 shadow-2xs mt-0.5 sm:mt-0">
                                                    <Archive className="w-4 h-4 sm:w-5 sm:h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                                        <h3 className="font-black text-slate-900 dark:text-white text-sm sm:text-lg tracking-tight">
                                                            Stall #
                                                            {stall.stall_number ||
                                                                stall.stall_id}
                                                        </h3>
                                                        <span className="text-[9px] sm:text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-900/50">
                                                            ID: {stall.stall_id}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1 sm:gap-1.5 mt-0.5 flex-wrap">
                                                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="truncate max-w-[120px] sm:max-w-none">
                                                            {stall.establishment ||
                                                                'Public Market'}
                                                        </span>
                                                        {stall.location && (
                                                            <>
                                                                <span>•</span>
                                                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                <span className="truncate max-w-[100px] sm:max-w-none">
                                                                    {
                                                                        stall.location
                                                                    }
                                                                </span>
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="shrink-0">
                                                <Badge className="bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 font-bold px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs rounded-full">
                                                    Terminated
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Termination Reason & Audit Banner */}
                                        <div className="p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                            <div className="flex items-start gap-2 text-rose-950 dark:text-rose-200">
                                                <Info
                                                    size={15}
                                                    className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                                                />
                                                <div>
                                                    <span className="font-bold text-rose-900 dark:text-rose-300">
                                                        Termination Ground:{' '}
                                                    </span>
                                                    <span className="font-semibold text-rose-800 dark:text-rose-200">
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
                                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-rose-800 dark:text-rose-200 bg-rose-100 dark:bg-rose-900/60 border border-rose-300/60 dark:border-rose-800/60 px-2 py-0.5 rounded-md font-medium shrink-0 self-start sm:self-auto">
                                                    <Calendar size={11} />
                                                    <span>
                                                        Closed on{' '}
                                                        {stall.terminated_at}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Historical Details Metric Grid */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 text-xs">
                                            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs">
                                                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-zinc-400 block font-bold uppercase tracking-wider mb-1 truncate">
                                                    Past Monthly Rate
                                                </span>
                                                <span className="font-black text-slate-900 dark:text-white font-mono text-xs sm:text-base truncate block">
                                                    {formatRentalRate(
                                                        stall.rental_rate,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs">
                                                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-zinc-400 block font-bold uppercase tracking-wider mb-1 truncate">
                                                    Lease Period
                                                </span>
                                                <span className="font-bold text-slate-900 dark:text-white text-[11px] sm:text-sm font-mono truncate block">
                                                    {stall.start_date} –{' '}
                                                    {stall.end_date}
                                                </span>
                                            </div>

                                            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/60 shadow-2xs col-span-2 sm:col-span-1">
                                                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-zinc-400 block font-bold uppercase tracking-wider mb-1">
                                                    Contract Status
                                                </span>
                                                <span className="font-bold text-slate-700 dark:text-zinc-300 text-xs flex items-center gap-1.5">
                                                    <CheckCircle2
                                                        size={13}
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

            {/* Delinquency / Kick Policy Warning Modal */}
            <DelinquencyWarningModal
                isOpen={isWarningModalOpen}
                onClose={() => setIsWarningModalOpen(false)}
                stall={selectedStallForWarning || criticalStall}
                vendorName={vendor_name}
            />
        </>
    );
}

MyStall.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default MyStall;
