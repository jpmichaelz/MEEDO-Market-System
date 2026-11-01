import {
    AlertCircle,
    AlertTriangle,
    Ban,
    CheckCircle,
    Download,
    FileDown,
    FileSpreadsheet,
    ListFilter,
    RotateCcw,
    Search,
    TrendingUp,
    X,
} from 'lucide-react';
import { useState, useRef } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { PaymentFilters } from './payment_types';

interface PaymentTransactionFilterProps {
    filters: PaymentFilters;
    onFilterChange: (key: string, value: string) => void;
}

// Payment quick status chips with rich colors for fast scanning
const statusChips = [
    {
        value: '',
        label: 'All Records',
        icon: null,
        activeClass:
            'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-1 ring-emerald-600',
        inactiveClass:
            'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-200 dark:hover:bg-slate-700',
    },
    {
        value: 'unpaid',
        label: 'Unpaid Rent',
        icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
        activeClass:
            'bg-amber-600 text-white border-amber-600 shadow-xs ring-1 ring-amber-600',
        inactiveClass:
            'bg-amber-50/80 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-900/50 hover:bg-amber-100',
    },
    {
        value: 'overdue',
        label: 'Overdue Dues',
        icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
        activeClass:
            'bg-rose-600 text-white border-rose-600 shadow-xs ring-1 ring-rose-600',
        inactiveClass:
            'bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200/80 dark:border-rose-900/50 hover:bg-rose-100',
    },
    {
        value: 'paid',
        label: 'Paid / Up to Date',
        icon: <CheckCircle className="w-3.5 h-3.5 shrink-0" />,
        activeClass:
            'bg-emerald-600 text-white border-emerald-600 shadow-xs ring-1 ring-emerald-600',
        inactiveClass:
            'bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-900/50 hover:bg-emerald-100',
    },
    {
        value: 'partial',
        label: 'Partial Payment',
        icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
        activeClass:
            'bg-orange-600 text-white border-orange-600 shadow-xs ring-1 ring-orange-600',
        inactiveClass:
            'bg-orange-50/80 dark:bg-orange-950/40 text-orange-800 dark:text-orange-300 border-orange-200/80 dark:border-orange-900/50 hover:bg-orange-100',
    },
    {
        value: 'advance',
        label: 'Advance Paid',
        icon: <TrendingUp className="w-3.5 h-3.5 shrink-0" />,
        activeClass:
            'bg-blue-600 text-white border-blue-600 shadow-xs ring-1 ring-blue-600',
        inactiveClass:
            'bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200/80 dark:border-blue-900/50 hover:bg-blue-100',
    },
    {
        value: 'voided',
        label: 'Voided',
        icon: <Ban className="w-3.5 h-3.5 shrink-0" />,
        activeClass:
            'bg-slate-800 dark:bg-slate-700 text-white border-slate-700 shadow-xs ring-1 ring-slate-700',
        inactiveClass:
            'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-200',
    },
] as const;

const dateSortOptions = [
    { value: '', label: 'Default Date' },
    { value: 'asc', label: 'Newest First' },
    { value: 'desc', label: 'Oldest First' },
];

const alphabeticalSortOptions = [
    { value: '', label: 'Default Name' },
    { value: 'asc', label: 'A to Z' },
    { value: 'desc', label: 'Z to A' },
];

export default function PaymentTransactionFilter({
    filters,
    onFilterChange,
}: PaymentTransactionFilterProps) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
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

    const handleDateSortChange = (value: string) => {
        onFilterChange('dateSort', value);
        setIsFilterOpen(false);
    };

    const handleAlphabeticalSortChange = (value: string) => {
        onFilterChange('alphabeticalSort', value);
        setIsFilterOpen(false);
    };

    const resetFilters = () => {
        onFilterChange('paymentStatus', '');
        onFilterChange('dateSort', '');
        onFilterChange('alphabeticalSort', '');
        onFilterChange('search', '');
        onFilterChange('paymentCategory', '');
        onFilterChange('dateFilter', '');
        setIsFilterOpen(false);
    };

    const hasActiveFilters = Boolean(
        filters.paymentStatus ||
        filters.dateSort ||
        filters.alphabeticalSort ||
        filters.search ||
        filters.dateFilter,
    );

    return (
        <div className="w-full min-w-0 max-w-full overflow-hidden bg-white dark:bg-[#11141F] border-b border-gray-200/80 dark:border-gray-800 px-3 sm:px-4 py-2.5 sm:py-3 transition-colors duration-200 space-y-2.5">
            {/* Row 1: Search bar + dropdown sort/export button */}
            <div className="flex items-center gap-2 sm:gap-3">
                {/* Search Bar with clear button */}
                <div className="relative flex-1 min-w-0">
                    <label htmlFor="payment-search-input" className="sr-only">
                        Search payment transactions
                    </label>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
                    <input
                        id="payment-search-input"
                        type="text"
                        aria-label="Search payment transactions"
                        placeholder="Search vendor, stall #, section, or OR #…"
                        value={filters.search}
                        onChange={(e) =>
                            onFilterChange('search', e.target.value)
                        }
                        className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm border border-gray-200 dark:border-gray-700/80 rounded-xl bg-gray-50/70 dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                    />
                    {filters.search && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => onFilterChange('search', '')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter & Sort Dropdown */}
                <DropdownMenu
                    open={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                >
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            className={`h-9 px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                                hasActiveFilters
                                    ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30'
                                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                            }`}
                        >
                            <ListFilter className="w-3.5 h-3.5" />
                            <span>Sort & Export</span>
                            {(filters.dateSort || filters.alphabeticalSort) && (
                                <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-[calc(100vw-2rem)] max-w-xs sm:w-80 p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-xl"
                    >
                        {/* Sort Options Columns */}
                        <div className="grid grid-cols-2 gap-2 p-1">
                            {/* Date Sort Column */}
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                    Date Order
                                </div>
                                {dateSortOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleDateSortChange(option.value)
                                        }
                                        className={`cursor-pointer rounded-lg text-xs ${filters.dateSort === option.value ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold' : ''}`}
                                    >
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>

                            {/* Alphabetical Sort Column */}
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                    Vendor Name
                                </div>
                                {alphabeticalSortOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleAlphabeticalSortChange(
                                                option.value,
                                            )
                                        }
                                        className={`cursor-pointer rounded-lg text-xs ${filters.alphabeticalSort === option.value ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold' : ''}`}
                                    >
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        </div>

                        {/* Date Scope Filter */}
                        <div className="border-t border-gray-100 dark:border-gray-800 pt-2 px-1">
                            <div className="px-2 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                Period Filter
                            </div>
                            <div className="grid grid-cols-3 gap-1">
                                {[
                                    { value: '', label: 'All Dates' },
                                    { value: 'today', label: 'Today Only' },
                                    { value: 'this_month', label: 'This Month' },
                                ].map((period) => (
                                    <button
                                        key={period.value}
                                        type="button"
                                        onClick={() => {
                                            onFilterChange('dateFilter', period.value);
                                            setIsFilterOpen(false);
                                        }}
                                        className={`px-2 py-1 rounded text-[11px] font-semibold text-center transition-colors cursor-pointer ${
                                            (filters.dateFilter || '') === period.value
                                                ? 'bg-emerald-600 text-white shadow-2xs'
                                                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                                        }`}
                                    >
                                        {period.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Reset & Export Row */}
                        <div className="border-t border-gray-100 dark:border-gray-800 pt-2.5 mt-2 flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetFilters}
                                className="flex items-center gap-1.5 flex-1 h-8 text-xs font-semibold rounded-lg cursor-pointer"
                            >
                                <RotateCcw className="w-3 h-3" />
                                Reset
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex items-center gap-1.5 flex-1 h-8 text-xs font-semibold rounded-lg cursor-pointer"
                                    >
                                        <Download className="w-3 h-3" />
                                        Export
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="rounded-xl"
                                >
                                    <DropdownMenuItem
                                        onClick={() => {
                                            toast.info(
                                                'Payment transaction export feature is available via the Reports terminal.',
                                            );
                                        }}
                                        className="text-xs cursor-pointer"
                                    >
                                        <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-600" />
                                        Export as CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => {
                                            window.print();
                                        }}
                                        className="text-xs cursor-pointer"
                                    >
                                        <FileDown className="w-4 h-4 mr-2 text-rose-600" />
                                        Print / Save as PDF
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Row 2: Category/Status Filter Chips - Smooth Horizontal Touch/Mouse Drag Scroll on Mobile */}
            <div
                ref={chipsScrollRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full min-w-0 max-w-full overflow-x-auto pb-0.5 select-none touch-pan-x cursor-grab active:cursor-grabbing no-scrollbar"
                style={{
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                    WebkitOverflowScrolling: 'touch',
                }}
            >
                <div role="tablist" aria-label="Payment Status Filter" className="flex items-center gap-1.5 w-max pr-2">
                    {statusChips.map((chip) => {
                        const isActive = filters.paymentStatus === chip.value;
                        return (
                            <button
                                key={chip.value}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => {
                                    if (isDraggingRef.current) return;
                                    onFilterChange(
                                        'paymentStatus',
                                        chip.value,
                                    );
                                }}
                                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all duration-150 cursor-pointer ${
                                    isActive
                                        ? chip.activeClass
                                        : chip.inactiveClass
                                }`}
                            >
                                {chip.icon && (
                                    <span
                                        className={
                                            isActive
                                                ? 'text-white'
                                                : 'opacity-70'
                                        }
                                    >
                                        {chip.icon}
                                    </span>
                                )}
                                <span>{chip.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
