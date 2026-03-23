import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';

interface PaymentFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        paymentStatus: string;
    };
    onFilterChange: (key: string, value: string) => void;
}

export default function PaymentFilter({
    filters,
    onFilterChange,
}: PaymentFilterProps) {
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
                <DateSortFilter
                    value={filters.dateSort}
                    onChange={(value) => onFilterChange('dateSort', value)}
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
                            color: 'green',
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
