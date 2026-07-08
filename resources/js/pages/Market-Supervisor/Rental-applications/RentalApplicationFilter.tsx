import { AlertCircle, CheckCircle, Clock, FileText } from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import EstablishmentFilter from '@/components/Filters/EstablishmentFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';

interface RentalApplicationFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        applicationStatus: string;
        establishment: string;
    };
    onFilterChange: (key: string, value: string) => void;
}

export default function RentalApplicationFilter({
    filters,
    onFilterChange,
}: RentalApplicationFilterProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 sm:py-4 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <SearchBarFilter
                    value={filters.search}
                    onChange={(value) => onFilterChange('search', value)}
                    placeholder="Search applications by vendor name or email..."
                    className="w-full "
                />
                <AlphabeticalSortFilter
                    value={filters.alphabeticalSort}
                    onChange={(value) =>
                        onFilterChange('alphabeticalSort', value)
                    }
                    className="cursor-pointer hover:text-blue-500"
                />
                <DateSortFilter
                    value={filters.dateSort}
                    onChange={(value) => onFilterChange('dateSort', value)}
                    label="Submitted"
                    className="cursor-pointer hover:text-blue-500"
                />
                <StatusFilter
                    value={filters.applicationStatus}
                    className="cursor-pointer hover:text-blue-500"
                    onChange={(value) =>
                        onFilterChange('applicationStatus', value)
                    }
                    options={[
                        {
                            value: 'draft',
                            label: 'Draft',
                            icon: <FileText className="w-4 h-4" />,
                            color: 'gray',
                        },
                        {
                            value: 'under_review',
                            label: 'Under Review',
                            icon: <Clock className="w-4 h-4" />,
                            color: 'blue',
                        },
                        {
                            value: 'pending',
                            label: 'Pending',
                            icon: <AlertCircle className="w-4 h-4" />,
                            color: 'yellow',
                        },
                        {
                            value: 'approved',
                            label: 'Approved',
                            icon: <CheckCircle className="w-4 h-4" />,
                            color: 'green',
                        },
                    ]}
                    emptyLabel="Status"
                />
                <EstablishmentFilter
                    value={filters.establishment}
                    className="cursor-pointer hover:text-blue-500"
                    onChange={(value) => onFilterChange('establishment', value)}
                />
            </div>
        </div>
    );
}
