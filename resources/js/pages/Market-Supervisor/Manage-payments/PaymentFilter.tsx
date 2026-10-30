import { CheckCircle, MinusCircle, RotateCcw, XCircle } from 'lucide-react';
import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import type { VendorPaymentFilters } from './payment_types';

interface PaymentFilterProps {
    filters: VendorPaymentFilters;
    onFilterChange: (key: string, value: string) => void;
    onResetFilters?: () => void;
}

const payerRatingOptions = [
    {
        value: 'good',
        label: 'Good Standing',
        icon: <CheckCircle className="w-3 h-3 text-emerald-500" />,
        color: 'green' as const,
    },
    {
        value: 'bad',
        label: 'Needs Attention',
        icon: <XCircle className="w-3 h-3 text-rose-500" />,
        color: 'red' as const,
    },
    {
        value: 'neutral',
        label: 'Neutral',
        icon: <MinusCircle className="w-3 h-3 text-slate-500" />,
        color: 'yellow' as const,
    },
];

export default function PaymentFilter({
    filters,
    onFilterChange,
    onResetFilters,
}: PaymentFilterProps) {
    const hasActiveFilters =
        Boolean(filters.search.trim()) ||
        Boolean(filters.alphabeticalSort) ||
        Boolean(filters.payerRating);

    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-3.5 md:px-4 py-2 sm:py-2.5 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 flex-1 w-full">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search by name, stall #, phone, or email..."
                        className="flex-1 min-w-[200px] w-full sm:w-auto"
                        inputClassName="h-8 text-xs pl-8 sm:pl-9 border-blue-400 dark:border-blue-500/80 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 rounded-lg shadow-xs"
                    />
                    <StatusFilter
                        value={filters.payerRating}
                        onChange={(value) => onFilterChange('payerRating', value)}
                        options={payerRatingOptions}
                        emptyLabel="All Payer Ratings"
                        className="h-8 px-2.5 text-xs rounded-lg border-slate-300/80 dark:border-slate-700 shadow-xs"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="h-8 px-2.5 text-xs rounded-lg border-slate-300/80 dark:border-slate-700 shadow-xs"
                    />

                    {hasActiveFilters && onResetFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onResetFilters}
                            className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg transition-all"
                        >
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />
                            Reset Filters
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
