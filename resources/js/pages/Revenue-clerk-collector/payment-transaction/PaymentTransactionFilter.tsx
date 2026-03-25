import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import type { PaymentFilters, SortDirection } from './payment_types';

interface PaymentTransactionFilterProps {
    filters: PaymentFilters;
    onFilterChange: (key: string, value: string) => void;
}

export default function PaymentTransactionFilter({
    filters,
    onFilterChange,
}: PaymentTransactionFilterProps) {
    return (
        <div className="w-full border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 py-4 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <SearchBarFilter
                    value={filters.search}
                    onChange={(value) => onFilterChange('search', value)}
                    placeholder="Search by reference, vendor, email, stall number (e.g., GYM-8),"
                    className="flex-1 min-w-[300px]"
                />
                <AlphabeticalSortFilter
                    value={filters.alphabeticalSort}
                    onChange={(value: SortDirection) =>
                        onFilterChange('alphabeticalSort', value)
                    }
                    className="cursor-pointer"
                />
                <DateSortFilter
                    value={filters.dateSort}
                    onChange={(value: SortDirection) =>
                        onFilterChange('dateSort', value)
                    }
                    label="Created"
                    className="cursor-pointer"
                />
                <StatusFilter
                    value={filters.paymentStatus}
                    className="cursor-pointer"
                    onChange={(value) => onFilterChange('paymentStatus', value)}
                    options={[
                        {
                            value: 'paid',
                            label: 'Paid',
                            icon: <CheckCircle className="w-4 h-4" />,
                            color: 'blue',
                        },
                        {
                            value: 'unpaid',
                            label: 'Unpaid',
                            icon: <XCircle className="w-4 h-4" />,
                            color: 'gray',
                        },
                        {
                            value: 'overdue',
                            label: 'Overdue',
                            icon: <XCircle className="w-4 h-4" />,
                            color: 'red',
                        },
                        {
                            value: 'partial',
                            label: 'Partial',
                            icon: <AlertCircle className="w-4 h-4" />,
                            color: 'yellow',
                        },
                    ]}
                    emptyLabel="Payment Status"
                />
            </div>
        </div>
    );
}
