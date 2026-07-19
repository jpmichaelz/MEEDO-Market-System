import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import type { VendorPaymentFilters } from './types';

interface PaymentsHistoryFiltersProps {
    filters: VendorPaymentFilters;
    onFilterChange: (key: string, value: string) => void;
}

export default function PaymentsHistoryFilters({
    filters,
    onFilterChange,
}: PaymentsHistoryFiltersProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 sm:py-4 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <SearchBarFilter
                    value={filters.search}
                    onChange={(value) => onFilterChange('search', value)}
                    placeholder="Search vendors by name or email..."
                    className="w-full"
                />
                <AlphabeticalSortFilter
                    value={filters.alphabeticalSort}
                    onChange={(value) =>
                        onFilterChange('alphabeticalSort', value)
                    }
                    className="cursor-pointer"
                />
            </div>
        </div>
    );
}
