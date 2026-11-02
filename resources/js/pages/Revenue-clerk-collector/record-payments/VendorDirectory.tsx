import {
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    HelpCircle,
    Loader2,
    Search,
    Store,
    X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '../payment-transaction/utils';

export interface SearchedVendor {
    vendor_id: number;
    user_id: number;
    vendor_name: string;
    contact_number: string;
    account_status: string;
    stalls: Array<{
        rental_id: number;
        rental_status: string;
        payment_status?: string;
        is_overdue?: boolean;
        overdue_months?: number;
        is_due_today?: boolean;
        due_date?: string | null;
        stall_number: string;
        section_name: string;
        establishment: string;
        monthly_rent: number;
        current_balance: number;
        due_month_label?: string | null;
        billing_timing?: 'past' | 'current' | 'future';
    }>;
}

interface VendorDirectoryProps {
    vendors: SearchedVendor[];
    selectedVendor: SearchedVendor | null;
    onSelectVendor: (vendor: SearchedVendor) => void;
    onPrefetchVendor?: (vendor: SearchedVendor) => void;
    loadingVendorId?: number | null;
    onClearSelection?: () => void;
}

export default function VendorDirectory({
    vendors,
    selectedVendor,
    onSelectVendor,
    onPrefetchVendor,
    loadingVendorId = null,
}: VendorDirectoryProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState<
        'due_today' | 'with_balance' | 'pending_deposit' | 'all'
    >('due_today');

    // Draggable scroll refs for mouse/touch gesture
    const chipsScrollRef = useRef<HTMLDivElement>(null);
    const isPointerDownRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);
    const isDraggingRef = useRef(false);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        const el = chipsScrollRef.current;
        if (!el) return;
        isPointerDownRef.current = true;
        startXRef.current = e.pageX - el.offsetLeft;
        scrollLeftRef.current = el.scrollLeft;
        isDraggingRef.current = false;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isPointerDownRef.current) return;
        const el = chipsScrollRef.current;
        if (!el) return;
        const x = e.pageX - el.offsetLeft;
        const walk = x - startXRef.current;
        if (Math.abs(walk) > 5) {
            isDraggingRef.current = true;
        }
        el.scrollLeft = scrollLeftRef.current - walk;
    };

    const handlePointerUp = () => {
        isPointerDownRef.current = false;
        setTimeout(() => {
            isDraggingRef.current = false;
        }, 50);
    };

    // Counts for filter tabs
    const counts = useMemo(() => {
        let dueToday = 0;
        let withBalance = 0;
        let pendingDeposit = 0;
        for (const v of vendors) {
            const hasDeposit = v.stalls.some(
                (s) => s.rental_status === 'pending',
            );
            const totalBalance = v.stalls.reduce(
                (sum, s) => sum + (s.current_balance || 0),
                0,
            );
            const isDueToday = v.stalls.some(
                (s) =>
                    Boolean(s.is_due_today || s.is_overdue) &&
                    (s.current_balance || 0) > 0,
            );

            if (isDueToday) dueToday++;
            if (hasDeposit) pendingDeposit++;
            if (totalBalance > 0) withBalance++;
        }
        return {
            all: vendors.length,
            dueToday,
            withBalance,
            pendingDeposit,
        };
    }, [vendors]);

    // Filter and sort vendors in memory: prioritize overdue, then highest balance
    const filteredVendors = useMemo(() => {
        let list = vendors;

        if (searchTerm.trim()) {
            const term = searchTerm.trim().toLowerCase();
            list = list.filter((v) => {
                const nameMatch = v.vendor_name.toLowerCase().includes(term);
                const contactMatch = v.contact_number
                    ?.toLowerCase()
                    .includes(term);
                const idMatch = String(v.vendor_id).includes(term);
                const stallMatch = v.stalls.some(
                    (s) =>
                        s.stall_number.toLowerCase().includes(term) ||
                        s.section_name.toLowerCase().includes(term) ||
                        s.establishment?.toLowerCase().includes(term),
                );
                return nameMatch || contactMatch || idMatch || stallMatch;
            });
        }

        if (activeFilter === 'due_today') {
            list = list.filter((v) =>
                v.stalls.some(
                    (s) =>
                        Boolean(s.is_due_today || s.is_overdue) &&
                        (s.current_balance || 0) > 0,
                ),
            );
        } else if (activeFilter === 'with_balance') {
            list = list.filter((v) =>
                v.stalls.some((s) => (s.current_balance || 0) > 0),
            );
        } else if (activeFilter === 'pending_deposit') {
            list = list.filter((v) =>
                v.stalls.some((s) => s.rental_status === 'pending'),
            );
        }

        // Sort: overdue vendors first, then vendors with balance (highest balance first), then name
        return [...list].sort((a, b) => {
            const aOverdue = a.stalls.some(
                (s) => Boolean(s.is_overdue) && (s.current_balance || 0) > 0,
            );
            const bOverdue = b.stalls.some(
                (s) => Boolean(s.is_overdue) && (s.current_balance || 0) > 0,
            );

            if (aOverdue && !bOverdue) return -1;
            if (!aOverdue && bOverdue) return 1;

            const aBalance = a.stalls.reduce(
                (sum, s) => sum + (s.current_balance || 0),
                0,
            );
            const bBalance = b.stalls.reduce(
                (sum, s) => sum + (s.current_balance || 0),
                0,
            );

            if (bBalance !== aBalance) {
                return bBalance - aBalance;
            }

            return a.vendor_name.localeCompare(b.vendor_name);
        });
    }, [vendors, searchTerm, activeFilter]);

    return (
        <div className="space-y-3">
            {/* Search & Filter Bar */}
            <div className="bg-slate-50/70 dark:bg-slate-900/40 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="relative">
                    <label
                        htmlFor="vendor-directory-search"
                        className="sr-only"
                    >
                        Search vendor directory
                    </label>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Search className="h-4 w-4" />
                    </div>
                    <Input
                        id="vendor-directory-search"
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search vendor by name, stall #, or phone number..."
                        aria-label="Search vendors"
                        className="h-10 pl-9 pr-8 text-xs sm:text-sm font-medium rounded-lg border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161B26] focus-visible:ring-emerald-500/20"
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            aria-label="Clear search"
                            className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Controls Bar: Drag-scrollable on mobile/desktop like other system pages */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                    <div
                        ref={chipsScrollRef}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        className="w-full sm:w-auto min-w-0 max-w-full overflow-x-auto pb-0.5 select-none touch-pan-x cursor-grab active:cursor-grabbing no-scrollbar"
                        style={{
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            WebkitOverflowScrolling: 'touch',
                        }}
                    >
                        <div
                            role="tablist"
                            aria-label="Vendor Status Filter"
                            className="flex items-center gap-1.5 w-max pr-2"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeFilter === 'due_today'}
                                onClick={() => {
                                    if (isDraggingRef.current) return;
                                    setActiveFilter('due_today');
                                }}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                    activeFilter === 'due_today'
                                        ? 'bg-rose-700 text-white shadow-2xs ring-1 ring-rose-700'
                                        : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-200/80 dark:border-rose-900/50'
                                }`}
                            >
                                Collect Today ({counts.dueToday})
                            </button>

                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeFilter === 'with_balance'}
                                onClick={() => {
                                    if (isDraggingRef.current) return;
                                    setActiveFilter('with_balance');
                                }}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                    activeFilter === 'with_balance'
                                        ? 'bg-amber-600 text-white shadow-2xs'
                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
                                }`}
                            >
                                All With Balance ({counts.withBalance})
                            </button>

                            <button
                                type="button"
                                role="tab"
                                aria-selected={
                                    activeFilter === 'pending_deposit'
                                }
                                onClick={() => {
                                    if (isDraggingRef.current) return;
                                    setActiveFilter('pending_deposit');
                                }}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                    activeFilter === 'pending_deposit'
                                        ? 'bg-amber-600 text-white shadow-2xs'
                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
                                }`}
                            >
                                Pending Deposit ({counts.pendingDeposit})
                            </button>

                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeFilter === 'all'}
                                onClick={() => {
                                    if (isDraggingRef.current) return;
                                    setActiveFilter('all');
                                }}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                    activeFilter === 'all'
                                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xs'
                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/60 border border-slate-200 dark:border-slate-700'
                                }`}
                            >
                                All Active ({counts.all})
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium shrink-0">
                        {/* Status Legend Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors shadow-2xs cursor-pointer"
                                    title="View payment status guide"
                                >
                                    <HelpCircle className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                    <span>Status Guide</span>
                                    <ChevronDown className="w-3 h-3 text-slate-400" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-80 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] shadow-xl z-50 space-y-2"
                            >
                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                                        Payment Status Guide
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                        MEEDO RCC
                                    </span>
                                </div>

                                <div className="space-y-1.5 text-xs">
                                    {/* Settled */}
                                    <div className="p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                                <span>Settled</span>
                                            </div>
                                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                                Paid for this month
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                            Zero balance (₱0.00). All stall
                                            rentals are fully paid and up to
                                            date.
                                        </p>
                                    </div>

                                    {/* Current Due */}
                                    <div className="p-2 rounded-lg bg-blue-50/50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-300">
                                                <span className="w-2 h-2 rounded-full bg-blue-500" />
                                                <span>Current Due</span>
                                            </div>
                                            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
                                                Due this month
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                            Active monthly rent for the current
                                            billing cycle. On schedule, not yet
                                            late or overdue.
                                        </p>
                                    </div>

                                    {/* Overdue */}
                                    <div className="p-2 rounded-lg bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300">
                                                <span className="w-2 h-2 rounded-full bg-rose-500" />
                                                <span>Overdue</span>
                                            </div>
                                            <span className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold">
                                                Overdue past due date
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                            Unpaid rental balance past the due
                                            date. Delinquent rent requiring
                                            priority collection.
                                        </p>
                                    </div>

                                    {/* Deposit Due */}
                                    <div className="p-2 rounded-lg bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
                                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                                <span>Deposit Due</span>
                                            </div>
                                            <span className="text-[10px] text-amber-700 dark:text-amber-300 font-semibold">
                                                Initial deposit
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                            One-month security deposit required
                                            before occupying and operating the
                                            stall.
                                        </p>
                                    </div>
                                </div>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
                            •
                        </span>

                        <span>
                            Showing {filteredVendors.length} of {vendors.length}{' '}
                            vendors
                        </span>
                    </div>
                </div>
            </div>

            {/* Empty State */}
            {filteredVendors.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 text-slate-500 text-xs sm:text-sm">
                    {searchTerm ? (
                        <span>
                            No vendors match your search &ldquo;{searchTerm}
                            &rdquo;.
                        </span>
                    ) : (
                        <span>No vendors found for this filter.</span>
                    )}
                </div>
            ) : (
                <>
                    {/* Desktop / Tablet View: High-Density Clean Table (md:block) */}
                    <div className="hidden md:block rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#161B26] overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    <tr>
                                        <th scope="col" className="py-3 px-4">
                                            Vendor
                                        </th>
                                        <th scope="col" className="py-3 px-4">
                                            Stall / Location
                                        </th>
                                        <th scope="col" className="py-3 px-4">
                                            Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3 px-4 text-right"
                                        >
                                            Balance Due
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3 px-4 text-right"
                                        >
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                    {filteredVendors.map((vendor) => {
                                        const isSelected =
                                            selectedVendor?.vendor_id ===
                                            vendor.vendor_id;
                                        const hasPendingDeposit =
                                            vendor.stalls.some(
                                                (s) =>
                                                    s.rental_status ===
                                                    'pending',
                                            );
                                        const overdueStalls =
                                            vendor.stalls.filter(
                                                (s) =>
                                                    Boolean(s.is_overdue) &&
                                                    (s.current_balance || 0) >
                                                        0,
                                            );
                                        const hasOverdue =
                                            overdueStalls.length > 0;
                                        const maxOverdueMonths = Math.max(
                                            0,
                                            ...overdueStalls.map(
                                                (s) => s.overdue_months || 1,
                                            ),
                                        );
                                        const totalBalance =
                                            vendor.stalls.reduce(
                                                (sum, s) =>
                                                    sum +
                                                    (s.current_balance || 0),
                                                0,
                                            );

                                        const dueStalls = vendor.stalls.filter(
                                            (s) => (s.current_balance || 0) > 0,
                                        );
                                        const isFutureBill = dueStalls.some(
                                            (s) =>
                                                s.billing_timing === 'future',
                                        );
                                        const futureMonthName = dueStalls.find(
                                            (s) =>
                                                s.billing_timing === 'future',
                                        )?.due_month_label;

                                        const statusSubtitle = (() => {
                                            if (hasPendingDeposit) {
                                                return 'Initial deposit';
                                            }
                                            if (hasOverdue) {
                                                return maxOverdueMonths > 1
                                                    ? `Overdue by ${maxOverdueMonths} months`
                                                    : 'Overdue by 1 month';
                                            }
                                            if (totalBalance > 0) {
                                                if (
                                                    isFutureBill &&
                                                    futureMonthName
                                                ) {
                                                    return `Due in ${futureMonthName}`;
                                                }
                                                return 'Due this month';
                                            }
                                            return 'Paid for this month';
                                        })();

                                        const rowBgClass = isSelected
                                            ? 'bg-emerald-50 dark:bg-emerald-950/40 ring-1 ring-inset ring-emerald-500/30'
                                            : hasPendingDeposit
                                              ? 'bg-amber-50/30 dark:bg-amber-950/20 hover:bg-amber-50/60 dark:hover:bg-amber-950/35'
                                              : hasOverdue
                                                ? 'bg-rose-50/30 dark:bg-rose-950/20 hover:bg-rose-50/60 dark:hover:bg-rose-950/35'
                                                : totalBalance > 0
                                                  ? 'bg-blue-50/20 dark:bg-blue-950/20 hover:bg-blue-50/40 dark:hover:bg-blue-950/30'
                                                  : 'bg-white dark:bg-[#161B26] hover:bg-slate-50/80 dark:hover:bg-slate-900/50';

                                        return (
                                            <tr
                                                key={vendor.vendor_id}
                                                onClick={() => {
                                                    if (
                                                        loadingVendorId !== null
                                                    )
                                                        return;
                                                    onSelectVendor(vendor);
                                                }}
                                                onMouseEnter={() =>
                                                    onPrefetchVendor?.(vendor)
                                                }
                                                onFocus={() =>
                                                    onPrefetchVendor?.(vendor)
                                                }
                                                className={`transition-colors cursor-pointer group ${rowBgClass}`}
                                            >
                                                {/* Vendor Name */}
                                                <td className="py-3 px-4">
                                                    <span className="text-[15px] font-semibold text-slate-900 dark:text-white block group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                                                        {vendor.vendor_name}
                                                    </span>
                                                </td>

                                                {/* Stall / Location */}
                                                <td className="py-3 px-4">
                                                    {vendor.stalls.length ===
                                                    1 ? (
                                                        <div className="space-y-0.5">
                                                            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                                                                <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-[11px] border border-slate-200/70 dark:border-slate-700/80">
                                                                    {
                                                                        vendor
                                                                            .stalls[0]
                                                                            ?.stall_number
                                                                    }
                                                                    {' | '}
                                                                    {vendor
                                                                        .stalls[0]
                                                                        ?.section_name ||
                                                                        'General'}
                                                                </span>
                                                            </span>
                                                            <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[180px]">
                                                                {vendor
                                                                    .stalls[0]
                                                                    ?.establishment ||
                                                                    'Public Market'}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="space-y-0.5">
                                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-[11px] border border-slate-200/80 dark:border-slate-700/80">
                                                                {
                                                                    vendor
                                                                        .stalls
                                                                        .length
                                                                }{' '}
                                                                Stalls
                                                            </span>
                                                            <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate max-w-[180px]">
                                                                {vendor.stalls
                                                                    .map(
                                                                        (s) =>
                                                                            `#${s.stall_number}`,
                                                                    )
                                                                    .join(', ')}
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Status Badge */}
                                                <td className="py-3 px-4">
                                                    <div className="space-y-0.5">
                                                        {hasPendingDeposit ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70 shadow-2xs">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                                <span>
                                                                    Deposit Due
                                                                </span>
                                                            </span>
                                                        ) : hasOverdue ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70 shadow-2xs">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                                                <span>
                                                                    Overdue
                                                                </span>
                                                            </span>
                                                        ) : totalBalance > 0 ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/70 shadow-2xs">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                                <span>
                                                                    Current Due
                                                                </span>
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 shadow-2xs">
                                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                                                <span>
                                                                    Settled
                                                                </span>
                                                            </span>
                                                        )}
                                                        {statusSubtitle && (
                                                            <div
                                                                className={`text-[11px] font-medium ${
                                                                    hasPendingDeposit
                                                                        ? 'text-amber-700 dark:text-amber-300'
                                                                        : hasOverdue
                                                                          ? 'text-rose-600 dark:text-rose-400'
                                                                          : totalBalance >
                                                                              0
                                                                            ? 'text-slate-500 dark:text-slate-400'
                                                                            : 'text-emerald-600 dark:text-emerald-400'
                                                                }`}
                                                            >
                                                                {statusSubtitle}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Balance Due */}
                                                <td className="py-3 px-4 text-right">
                                                    {totalBalance > 0 ? (
                                                        <span
                                                            className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-mono font-bold shadow-2xs ${
                                                                hasOverdue
                                                                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/60'
                                                                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60'
                                                            }`}
                                                        >
                                                            {formatCurrency(
                                                                totalBalance,
                                                            )}
                                                        </span>
                                                    ) : (
                                                        <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                                                            ₱0.00 Due
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Action */}
                                                <td className="py-3 px-4 text-right">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        disabled={
                                                            loadingVendorId !==
                                                            null
                                                        }
                                                        className="h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-all shadow-2xs bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white group-hover:shadow-xs"
                                                    >
                                                        {loadingVendorId ===
                                                        vendor.vendor_id ? (
                                                            <>
                                                                <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                                                                <span>
                                                                    Opening…
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <span>
                                                                    Collect
                                                                </span>
                                                                <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
                                                            </>
                                                        )}
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile View: Simplified Touch Cards (md:hidden) */}
                    <div className="grid grid-cols-1 gap-2.5 md:hidden">
                        {filteredVendors.map((vendor) => {
                            const isSelected =
                                selectedVendor?.vendor_id === vendor.vendor_id;
                            const hasPendingDeposit = vendor.stalls.some(
                                (s) => s.rental_status === 'pending',
                            );
                            const overdueStalls = vendor.stalls.filter(
                                (s) =>
                                    Boolean(s.is_overdue) &&
                                    (s.current_balance || 0) > 0,
                            );
                            const hasOverdue = overdueStalls.length > 0;
                            const maxOverdueMonths = Math.max(
                                0,
                                ...overdueStalls.map(
                                    (s) => s.overdue_months || 1,
                                ),
                            );
                            const totalBalance = vendor.stalls.reduce(
                                (sum, s) => sum + (s.current_balance || 0),
                                0,
                            );
                            const dueStalls = vendor.stalls.filter(
                                (s) => (s.current_balance || 0) > 0,
                            );
                            const isFutureBill = dueStalls.some(
                                (s) => s.billing_timing === 'future',
                            );
                            const futureMonthName = dueStalls.find(
                                (s) => s.billing_timing === 'future',
                            )?.due_month_label;

                            const statusSubtitle = (() => {
                                if (hasPendingDeposit) {
                                    return 'Initial deposit';
                                }
                                if (hasOverdue) {
                                    return maxOverdueMonths > 1
                                        ? `Overdue by ${maxOverdueMonths} months`
                                        : 'Overdue by 1 month';
                                }
                                if (totalBalance > 0) {
                                    if (isFutureBill && futureMonthName) {
                                        return `Due in ${futureMonthName}`;
                                    }
                                    return 'Due this month';
                                }
                                return 'Paid for this month';
                            })();
                            const nameParts = vendor.vendor_name
                                .trim()
                                .split(/\s+/);
                            const initials = (
                                (nameParts[0]?.[0] || 'V') +
                                (nameParts[1]?.[0] || '')
                            ).toUpperCase();

                            const headerBgClass = hasPendingDeposit
                                ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60'
                                : hasOverdue
                                  ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200/80 dark:border-rose-800/60'
                                  : totalBalance > 0
                                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-200/80 dark:border-blue-800/60'
                                    : 'bg-slate-50/90 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800';

                            const avatarMobileClass = hasPendingDeposit
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200 border-amber-200 dark:border-amber-800'
                                : hasOverdue
                                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200 border-rose-200 dark:border-rose-800'
                                  : totalBalance > 0
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200 border-blue-200 dark:border-blue-800'
                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';

                            const cardBorderClass = isSelected
                                ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20'
                                : hasPendingDeposit
                                  ? 'bg-white dark:bg-[#161B26] border-amber-300 dark:border-amber-700/80 hover:border-amber-400'
                                  : hasOverdue
                                    ? 'bg-white dark:bg-[#161B26] border-rose-300 dark:border-rose-700/80 hover:border-rose-400'
                                    : totalBalance > 0
                                      ? 'bg-white dark:bg-[#161B26] border-blue-300 dark:border-blue-700/80 hover:border-blue-400'
                                      : 'bg-white dark:bg-[#161B26] border-emerald-200 dark:border-emerald-800/70 hover:border-emerald-300';

                            return (
                                <div
                                    key={vendor.vendor_id}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => {
                                        if (loadingVendorId !== null) return;
                                        onSelectVendor(vendor);
                                    }}
                                    onTouchStart={() =>
                                        onPrefetchVendor?.(vendor)
                                    }
                                    onMouseEnter={() =>
                                        onPrefetchVendor?.(vendor)
                                    }
                                    onKeyDown={(e) => {
                                        if (
                                            e.key === 'Enter' ||
                                            e.key === ' '
                                        ) {
                                            e.preventDefault();
                                            if (loadingVendorId !== null)
                                                return;
                                            onSelectVendor(vendor);
                                        }
                                    }}
                                    className={`relative rounded-xl border text-left transition-all duration-200 cursor-pointer overflow-hidden shadow-xs hover:shadow-sm ${cardBorderClass} ${
                                        loadingVendorId !== null
                                            ? 'pointer-events-none opacity-80'
                                            : ''
                                    }`}
                                >
                                    {/* Corner Status Badge sticking directly to Top-Right Corner */}
                                    <div className="absolute top-0 right-0 z-10">
                                        {hasPendingDeposit ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-bl-lg text-[11px] font-bold border-b border-l shadow-2xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                <span>Deposit Due</span>
                                            </span>
                                        ) : hasOverdue ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-bl-lg text-[11px] font-bold border-b border-l shadow-2xs bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60">
                                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                                <span>Overdue</span>
                                            </span>
                                        ) : totalBalance > 0 ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-bl-lg text-[11px] font-bold border-b border-l shadow-2xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900/60">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                <span>Current Due</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-bl-lg text-[11px] font-bold border-b border-l shadow-2xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60">
                                                <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                                <span>Settled</span>
                                            </span>
                                        )}
                                    </div>

                                    {/* Card Header */}
                                    <div
                                        className={`${headerBgClass} px-3.5 py-2.5 border-b flex items-center justify-between gap-2 pr-24`}
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div
                                                className={`w-6 h-6 rounded-md font-bold text-[10px] flex items-center justify-center shrink-0 border ${avatarMobileClass}`}
                                            >
                                                {initials}
                                            </div>
                                            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                                {vendor.vendor_name}
                                            </h3>
                                        </div>
                                    </div>

                                    {/* Card Body */}
                                    <div className="p-3 flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                            <div className="w-7 h-7 rounded-md bg-emerald-500/10 dark:bg-emerald-400/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                <Store className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                                    {vendor.stalls.length === 1
                                                        ? `${vendor.stalls[0]?.stall_number} | ${vendor.stalls[0]?.section_name || 'General'}`
                                                        : `${vendor.stalls.length} Stalls`}
                                                </div>
                                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                    {vendor.stalls.length === 1
                                                        ? vendor.stalls[0]
                                                              ?.establishment ||
                                                          'Public Market'
                                                        : vendor.stalls
                                                              .map(
                                                                  (s) =>
                                                                      `#${s.stall_number}`,
                                                              )
                                                              .join(', ')}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right: Balance & Collect Action */}
                                        <div className="flex items-center gap-2.5 shrink-0">
                                            <div className="text-right">
                                                {totalBalance > 0 ? (
                                                    <div
                                                        className={`text-xs font-mono font-bold ${
                                                            hasOverdue
                                                                ? 'text-rose-600 dark:text-rose-400'
                                                                : 'text-blue-600 dark:text-blue-400'
                                                        }`}
                                                    >
                                                        {formatCurrency(
                                                            totalBalance,
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500">
                                                        ₱0.00 Due
                                                    </div>
                                                )}
                                                <div
                                                    className={`text-[10px] font-medium leading-none mt-0.5 ${
                                                        hasPendingDeposit
                                                            ? 'text-amber-700 dark:text-amber-300'
                                                            : hasOverdue
                                                              ? 'text-rose-600 dark:text-rose-400'
                                                              : totalBalance > 0
                                                                ? 'text-slate-500 dark:text-slate-400'
                                                                : 'text-emerald-600 dark:text-emerald-400'
                                                    }`}
                                                >
                                                    {statusSubtitle}
                                                </div>
                                            </div>

                                            <Button
                                                type="button"
                                                size="sm"
                                                disabled={
                                                    loadingVendorId !== null
                                                }
                                                className="h-8 px-2.5 rounded-lg text-xs font-semibold cursor-pointer shrink-0 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-2xs disabled:opacity-60"
                                            >
                                                {loadingVendorId ===
                                                vendor.vendor_id ? (
                                                    <>
                                                        <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                                                        <span>Opening…</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>Collect</span>
                                                        <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
