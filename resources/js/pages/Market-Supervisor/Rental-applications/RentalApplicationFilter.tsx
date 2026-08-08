import {
    AlertCircle,
    CheckCircle,
    Clock,
    FileText,
    RotateCcw,
} from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import EstablishmentFilter from '@/components/Filters/EstablishmentFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';

interface RentalApplicationFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        applicationStatus: string;
        establishment: string;
    };
    onFilterChange: (key: string, value: string) => void;
    onResetFilters?: () => void;
}

export default function RentalApplicationFilter({
    filters,
    onFilterChange,
    onResetFilters,
}: RentalApplicationFilterProps) {
    const hasActiveFilters =
        Boolean(filters.search.trim()) ||
        Boolean(filters.alphabeticalSort) ||
        Boolean(filters.dateSort) ||
        Boolean(filters.applicationStatus) ||
        Boolean(filters.establishment);

    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2.5 sm:px-3 py-1.5 sm:py-2 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search applicant name or email..."
                        className="w-full sm:w-52 md:w-56 lg:w-64 flex-1 sm:flex-none"
                        inputClassName="h-7.5 sm:h-8 text-xs pl-8"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="h-7.5 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <DateSortFilter
                        value={filters.dateSort}
                        onChange={(value) => onFilterChange('dateSort', value)}
                        label="Submitted"
                        className="h-7.5 sm:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <StatusFilter
                        value={filters.applicationStatus}
                        className="h-7.5 sm:h-8 px-2 text-xs hover:text-blue-500"
                        onChange={(value) =>
                            onFilterChange('applicationStatus', value)
                        }
                        options={[
                            {
                                value: 'draft',
                                label: 'Draft',
                                icon: (
                                    <FileText className="w-3 h-3 text-slate-500" />
                                ),
                                color: 'gray',
                            },
                            {
                                value: 'under_review',
                                label: 'Under Review',
                                icon: (
                                    <Clock className="w-3 h-3 text-blue-500" />
                                ),
                                color: 'blue',
                            },
                            {
                                value: 'pending',
                                label: 'Pending',
                                icon: (
                                    <AlertCircle className="w-3 h-3 text-amber-500" />
                                ),
                                color: 'yellow',
                            },
                            {
                                value: 'approved',
                                label: 'Approved',
                                icon: (
                                    <CheckCircle className="w-3 h-3 text-emerald-500" />
                                ),
                                color: 'green',
                            },
                        ]}
                        emptyLabel="All Statuses"
                    />
                    <EstablishmentFilter
                        value={filters.establishment}
                        className="h-7.5 sm:h-8 px-2 text-xs hover:text-blue-500"
                        onChange={(value) =>
                            onFilterChange('establishment', value)
                        }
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
