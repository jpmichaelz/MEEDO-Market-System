import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import { CheckCircle, MinusCircle, RotateCcw, XCircle } from 'lucide-react';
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
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2.5 sm:px-3 py-1.5 sm:py-2 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search vendor name or email..."
                        className="w-full sm:w-56 md:w-64 flex-1 sm:flex-none"
                        inputClassName="h-7.5 sm:h-8 text-xs pl-8"
                    />
                    <StatusFilter
                        value={filters.payerRating}
                        onChange={(value) => onFilterChange('payerRating', value)}
                        options={payerRatingOptions}
                        emptyLabel="All Payer Ratings"
                        className="h-7.5 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="h-7.5 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />

                    {hasActiveFilters && onResetFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onResetFilters}
                            className="h-7.5 sm:h-8 px-2 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Reset Filters
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
