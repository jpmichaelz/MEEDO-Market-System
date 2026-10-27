import { AlertTriangle, CheckCircle, Clock, MinusCircle, Sparkles, XCircle } from 'lucide-react';
import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import type { VendorPaymentFilters } from './types';

interface PaymentsHistoryFiltersProps {
    filters: VendorPaymentFilters;
    onFilterChange: (key: string, value: string) => void;
}

const paymentStatusOptions = [
    {
        value: 'overdue',
        label: 'Overdue',
        icon: <AlertTriangle className="w-4 h-4 text-rose-500" />,
        color: 'red' as const,
    },
    {
        value: 'partial',
        label: 'Partial Pay',
        icon: <Clock className="w-4 h-4 text-amber-500" />,
        color: 'yellow' as const,
    },
    {
        value: 'advance',
        label: 'Paid in Advance',
        icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
        color: 'indigo' as const,
    },
    {
        value: 'completed',
        label: 'Fully Paid',
        icon: <CheckCircle className="w-4 h-4 text-emerald-500" />,
        color: 'green' as const,
    },
];

const payerRatingOptions = [
    {
        value: 'good',
        label: 'Good Payer',
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'green' as const,
    },
    {
        value: 'bad',
        label: 'Bad Payer',
        icon: <XCircle className="w-4 h-4" />,
        color: 'red' as const,
    },
    {
        value: 'neutral',
        label: 'Neutral',
        icon: <MinusCircle className="w-4 h-4" />,
        color: 'yellow' as const,
    },
];

export default function PaymentsHistoryFilters({
    filters,
    onFilterChange,
}: PaymentsHistoryFiltersProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-3.5 md:px-4 py-2 sm:py-2.5 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between flex-wrap gap-3 sm:gap-4">
                <SearchBarFilter
                    value={filters.search}
                    onChange={(value) => onFilterChange('search', value)}
                    placeholder="Search vendors by name or email..."
                    className="w-full sm:w-72 md:w-80 flex-1 sm:flex-none"
                />
                <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-3">
                    <StatusFilter
                        value={filters.status}
                        onChange={(value) => onFilterChange('status', value)}
                        options={paymentStatusOptions}
                        emptyLabel="Status"
                        className="cursor-pointer w-full justify-center px-1 sm:px-3 text-[11px] sm:text-xs font-semibold tracking-tight [&_svg]:w-3.5 [&_svg]:h-3.5 sm:[&_svg]:w-4 sm:[&_svg]:h-4 [&_svg]:shrink-0 gap-1 sm:gap-1.5"
                    />
                    <StatusFilter
                        value={filters.payerRating}
                        onChange={(value) =>
                        onFilterChange('payerRating', value)
                        }
                        options={payerRatingOptions}
                        emptyLabel="Rating"
                        className="cursor-pointer w-full justify-center px-1 sm:px-3 text-[11px] sm:text-xs font-semibold tracking-tight [&_svg]:w-3.5 [&_svg]:h-3.5 sm:[&_svg]:w-4 sm:[&_svg]:h-4 [&_svg]:shrink-0 gap-1 sm:gap-1.5"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="cursor-pointer w-full justify-center px-1 sm:px-3 text-[11px] sm:text-xs font-semibold tracking-tight [&_svg]:w-3.5 [&_svg]:h-3.5 sm:[&_svg]:w-4 sm:[&_svg]:h-4 [&_svg]:shrink-0 gap-1 sm:gap-1.5"
                    />
                </div>
            </div>
        </div>
    );
}
