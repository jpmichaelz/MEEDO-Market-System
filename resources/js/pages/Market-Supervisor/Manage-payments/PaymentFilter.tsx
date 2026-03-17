import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import { Button } from '@/components/ui/button';
import { ArrowDownAZ, ArrowUpAZ } from 'lucide-react';
import type { Payment, PaymentFilters } from './payment_types';

interface PaymentFilterProps {
    filters: PaymentFilters;
    payments: Payment[];
    onFilterChange: (key: keyof PaymentFilters, value: string) => void;
    onFilteredPayments?: (filteredPayments: Payment[]) => void;
}

export default function PaymentFilter({
    filters,
    payments,
    onFilterChange,
    onFilteredPayments,
}: PaymentFilterProps) {
    const toggleSort = () => {
        // If it was asc → desc, if desc or empty → asc
        const nextSort = filters.sort === 'asc' ? 'desc' : 'asc';
        onFilterChange('sort', nextSort);
    };

    return (
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 px-6 py-4 backdrop-blur-md transition-colors duration-300">
            <div className="flex items-center gap-4">
                {/* Modern Search Input */}
                <div className="relative flex-1 group">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search by reference, vendor name or amount..."
                        className="flex-1"
                        items={payments}
                        searchFields={[
                            'reference_number',
                            'vendor.first_name',
                            'vendor.last_name',
                            'amount',
                            'description',
                        ]}
                        onFilteredItems={onFilteredPayments}
                    />
                </div>

                {/* Aesthetic Sort Button */}
                <Button
                    variant="outline"
                    onClick={toggleSort}
                    className={`h-10 rounded-xl px-5 border-slate-200 dark:border-slate-700 transition-all duration-300 shadow-sm
                        ${
                            filters.sort
                                ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                >
                    {filters.sort === 'desc' ? (
                        <ArrowDownAZ className="size-4 mr-2" />
                    ) : (
                        <ArrowUpAZ className="size-4 mr-2" />
                    )}
                    <span className="text-sm font-semibold tracking-wide">
                        {filters.sort === 'desc'
                            ? 'Z-A / Newest'
                            : 'A-Z / Oldest'}
                    </span>
                </Button>
            </div>
        </div>
    );
}
