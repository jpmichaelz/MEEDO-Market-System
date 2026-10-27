import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    CreditCard,
    DollarSign,
    MapPin,
    Search,
    Sparkles,
    Store,
    User,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Payment } from '../payment-transaction/payment_types';
import { formatCurrency } from '../payment-transaction/utils';

interface VendorSummaryProps {
    vendor: {
        vendor_id: number;
        user_id?: number;
        vendor_name: string;
        contact_number?: string;
        email?: string;
    };
    payments: Payment[];
    hasPendingSecurityDeposit: boolean;
    onCollectPayment: (payment: Payment) => void;
    onRecordSecurityDeposit: (payment: Payment) => void;
}

export default function VendorSummary({
    vendor,
    payments,
    hasPendingSecurityDeposit,
    onCollectPayment,
    onRecordSecurityDeposit,
}: VendorSummaryProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<
        'all' | 'due' | 'deposit' | 'paid'
    >('all');

    // Aggregate statistics
    const stats = useMemo(() => {
        let totalDues = 0;
        let dueCount = 0;
        let depositCount = 0;
        let paidCount = 0;

        for (const p of payments) {
            const isDeposit = Boolean(p.isPendingSecurityDeposit);
            const balanceOwed = p.balance ?? p.amount ?? 0;
            const isPaidUp =
                (p.status === 'completed' && balanceOwed <= 0) ||
                p.status === 'advance' ||
                Boolean(p.isAdvance);

            if (isDeposit) {
                depositCount++;
            } else if (isPaidUp) {
                paidCount++;
            } else {
                dueCount++;
                totalDues += balanceOwed;
            }
        }

        return {
            totalDues,
            dueCount,
            depositCount,
            paidCount,
            totalStalls: payments.length,
        };
    }, [payments]);

    // In-memory filter stalls by search term and status tab
    const filteredPayments = useMemo(() => {
        return payments.filter((item) => {
            const isDeposit = Boolean(item.isPendingSecurityDeposit);
            const balanceOwed = item.balance ?? item.amount ?? 0;
            const isPaidUp =
                (item.status === 'completed' && balanceOwed <= 0) ||
                item.status === 'advance' ||
                Boolean(item.isAdvance);

            // Status filter
            if (statusFilter === 'due' && (isDeposit || isPaidUp)) return false;
            if (statusFilter === 'deposit' && !isDeposit) return false;
            if (statusFilter === 'paid' && !isPaidUp) return false;

            // Search filter
            if (searchTerm.trim()) {
                const term = searchTerm.trim().toLowerCase();
                const stallMatch = item.stallNumber
                    ?.toLowerCase()
                    .includes(term);
                const sectionMatch = item.sectionName
                    ?.toLowerCase()
                    .includes(term);
                const estabMatch = item.establishment
                    ?.toLowerCase()
                    .includes(term);
                const refMatch = item.referenceNumber
                    ?.toLowerCase()
                    .includes(term);
                return Boolean(
                    stallMatch || sectionMatch || estabMatch || refMatch,
                );
            }

            return true;
        });
    }, [payments, statusFilter, searchTerm]);

    // Vendor initials
    const nameParts = vendor.vendor_name.trim().split(/\s+/);
    const initials = (nameParts[0]?.[0] || 'V') + (nameParts[1]?.[0] || '');

    return (
        <div className="space-y-3">
            {/* Vendor Profile Compact Header */}
            <div className="p-3 sm:p-3.5 rounded-xl bg-slate-900 text-white shadow-xs border border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs uppercase">
                            {initials || <User className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-sm sm:text-base font-bold text-white truncate">
                                    {vendor.vendor_name}
                                </h2>
                                <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    Active
                                </span>
                            </div>
                            <p className="text-[11px] text-slate-400">
                                Vendor #{vendor.vendor_id} • Tel:{' '}
                                {vendor.contact_number || 'N/A'}
                            </p>
                        </div>
                    </div>

                    {/* Quick Stats Chips */}
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                        <div className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5">
                            <Store className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-slate-300 font-semibold text-[11px]">
                                {stats.totalStalls} Stalls
                            </span>
                        </div>

                        <div className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-1.5">
                            <span className="text-emerald-300 font-bold font-mono text-xs">
                                {formatCurrency(stats.totalDues)} Due
                            </span>
                        </div>

                        {hasPendingSecurityDeposit && (
                            <div className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/30 text-amber-200 font-bold text-[11px] flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Deposit Due
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Controls Bar: Title, Search, and Tabs */}
            <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Store className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Select Stall to Collect</span>
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            ({filteredPayments.length} of {payments.length})
                        </span>
                    </div>

                    {/* Compact Filter Tabs */}
                    <div className="flex items-center gap-1 overflow-x-auto p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs shrink-0">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('all')}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                                statusFilter === 'all'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                            }`}
                        >
                            All ({payments.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setStatusFilter('due')}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                                statusFilter === 'due'
                                    ? 'bg-rose-600 text-white shadow-2xs font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-rose-600'
                            }`}
                        >
                            Dues ({stats.dueCount})
                        </button>
                        {stats.depositCount > 0 && (
                            <button
                                type="button"
                                onClick={() => setStatusFilter('deposit')}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                                    statusFilter === 'deposit'
                                        ? 'bg-amber-600 text-white shadow-2xs font-bold'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-amber-600'
                                }`}
                            >
                                Deposit ({stats.depositCount})
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setStatusFilter('paid')}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                                statusFilter === 'paid'
                                    ? 'bg-emerald-600 text-white shadow-2xs font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-emerald-600'
                            }`}
                        >
                            Settled ({stats.paidCount})
                        </button>
                    </div>
                </div>

                {/* Search if vendor has more than 1 stall */}
                {payments.length > 1 && (
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                            <Search className="h-3.5 w-3.5" />
                        </div>
                        <Input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Filter by stall number or section..."
                            className="h-8 pl-8 pr-7 text-xs font-medium rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161B26]"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Stalls Cards Grid - Compact & Balanced Proportions */}
            {filteredPayments.length === 0 ? (
                <div className="p-6 text-center rounded-xl bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 text-slate-500 text-xs">
                    {searchTerm ? (
                        <span>No stalls match &ldquo;{searchTerm}&rdquo;.</span>
                    ) : (
                        <span>No stalls under this filter.</span>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {filteredPayments.map((item) => {
                        const isDeposit = Boolean(
                            item.isPendingSecurityDeposit,
                        );
                        const balanceOwed = item.balance ?? item.amount ?? 0;
                        const isPaidUp =
                            item.status === 'completed' && balanceOwed <= 0;
                        const isAdvance =
                            item.status === 'advance' ||
                            Boolean(item.isAdvance);
                        const isOverdue = item.status === 'overdue';

                        // Card border styling based on payment status
                        const borderTheme = isDeposit
                            ? 'border-amber-300 dark:border-amber-700/80 bg-amber-50/20 dark:bg-amber-950/20 hover:border-amber-400'
                            : isOverdue
                              ? 'border-rose-300 dark:border-rose-700/80 bg-rose-50/20 dark:bg-rose-950/20 hover:border-rose-400'
                              : isPaidUp || isAdvance
                                ? 'border-emerald-300 dark:border-emerald-700/80 bg-emerald-50/20 dark:bg-emerald-950/20 hover:border-emerald-400'
                                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161B26] hover:border-slate-400';

                        return (
                            <div
                                key={item.id}
                                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-all shadow-2xs hover:shadow-xs ${borderTheme}`}
                            >
                                {/* Header: Stall info + Status pill */}
                                <div className="space-y-2">
                                    <div className="flex items-start justify-between gap-1.5">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                                    Stall #{item.stallNumber}
                                                </h4>
                                                <span className="text-[10px] font-mono text-slate-400">
                                                    #{item.id}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                                <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                <span className="truncate">
                                                    {item.establishment ||
                                                        'Public Market'}
                                                    {item.sectionName
                                                        ? ` • ${item.sectionName}`
                                                        : ''}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Status Tag */}
                                        <div className="shrink-0">
                                            {isDeposit ? (
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                                                        item.daysRemaining !== undefined &&
                                                        item.daysRemaining !== null &&
                                                        item.daysRemaining <= 2
                                                            ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700 animate-pulse'
                                                            : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                                                    }`}
                                                >
                                                    <Clock className="w-2.5 h-2.5" />
                                                    <span>
                                                        Deposit Due
                                                        {item.daysRemaining !== undefined &&
                                                        item.daysRemaining !== null
                                                            ? ` (${item.daysRemaining === 0 ? 'Today' : `${item.daysRemaining}d`})`
                                                            : ''}
                                                    </span>
                                                </span>
                                            ) : isOverdue ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
                                                    <AlertTriangle className="w-2.5 h-2.5" />
                                                    Overdue
                                                </span>
                                            ) : isAdvance ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700">
                                                    <Sparkles className="w-2.5 h-2.5" />
                                                    Advance
                                                </span>
                                            ) : isPaidUp ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                                                    <CheckCircle2 className="w-2.5 h-2.5" />
                                                    Settled
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                                                    Rent Due
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Middle Financial Box */}
                                    <div className="p-2 rounded-lg bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 space-y-1">
                                        <div className="flex items-baseline justify-between text-[10px] text-slate-500 font-medium">
                                            <span>
                                                {isDeposit
                                                    ? 'Deposit Amount'
                                                    : isPaidUp && !isAdvance
                                                      ? 'Balance'
                                                      : 'Amount Due'}
                                            </span>
                                            <span>
                                                Rate:{' '}
                                                {formatCurrency(item.amount)}
                                                /mo
                                            </span>
                                        </div>

                                        <div className="flex items-baseline justify-between">
                                            <span className="text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-white leading-tight">
                                                {isPaidUp && !isAdvance
                                                    ? '₱0.00'
                                                    : formatCurrency(
                                                          balanceOwed,
                                                      )}
                                            </span>
                                            {item.referenceNumber && (
                                                <span className="text-[10px] font-mono text-slate-400">
                                                    Ref: {item.referenceNumber}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Collect Button: Clean, Clear, Uncluttered */}
                                <div>
                                    {isDeposit ? (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() =>
                                                onRecordSecurityDeposit(item)
                                            }
                                            className="w-full h-8 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                            <CreditCard className="h-3.5 w-3.5" />
                                            <span>Collect</span>
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() =>
                                                onCollectPayment(item)
                                            }
                                            className="w-full h-8 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                            <DollarSign className="h-3.5 w-3.5" />
                                            <span>Collect</span>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
