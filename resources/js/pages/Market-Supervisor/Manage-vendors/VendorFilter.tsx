import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import type { vendor } from './type';

interface VendorFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        approvalStatus: string;
    };
    onFilterChange: (key: string, value: string) => void;
    vendors?: vendor[];
}

export default function VendorFilter({
    filters,
    onFilterChange,
}: VendorFilterProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-3 py-1 sm:py-1.5 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 flex-1">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search vendors..."
                        className="w-full sm:w-56 md:w-64 flex-1 sm:flex-none"
                        inputClassName="h-7 sm:h-8 text-xs pl-9"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="h-7 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <DateSortFilter
                        value={filters.dateSort}
                        onChange={(value) => onFilterChange('dateSort', value)}
                        label="Created"
                        className="h-7 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <StatusFilter
                        value={filters.approvalStatus}
                        onChange={(value) =>
                            onFilterChange('approvalStatus', value)
                        }
                        options={[
                            {
                                value: 'pending',
                                label: 'Pending',
                                icon: <AlertCircle className="w-3 h-3" />,
                                color: 'yellow',
                            },
                            {
                                value: 'approved',
                                label: 'Approved',
                                icon: <CheckCircle className="w-3 h-3" />,
                                color: 'green',
                            },
                            {
                                value: 'rejected',
                                label: 'Rejected',
                                icon: <XCircle className="w-3 h-3" />,
                                color: 'red',
                            },
                        ]}
                        emptyLabel="Status"
                        className="h-7 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />
                </div>
            </div>
        </div>
    );
}
