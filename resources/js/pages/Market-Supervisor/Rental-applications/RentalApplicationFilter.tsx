import { ArrowUpDown, Building2, Filter, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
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

    const currentSortValue = useMemo(() => {
        if (filters.alphabeticalSort === 'asc') return 'name_asc';
        if (filters.alphabeticalSort === 'desc') return 'name_desc';
        if (filters.dateSort === 'asc') return 'date_asc';
        if (filters.dateSort === 'desc') return 'date_desc';
        return '';
    }, [filters.alphabeticalSort, filters.dateSort]);

    const handleSortChange = (value: string) => {
        if (value === 'name_asc') {
            onFilterChange('alphabeticalSort', 'asc');
            onFilterChange('dateSort', '');
        } else if (value === 'name_desc') {
            onFilterChange('alphabeticalSort', 'desc');
            onFilterChange('dateSort', '');
        } else if (value === 'date_asc') {
            onFilterChange('dateSort', 'asc');
            onFilterChange('alphabeticalSort', '');
        } else if (value === 'date_desc') {
            onFilterChange('dateSort', 'desc');
            onFilterChange('alphabeticalSort', '');
        } else {
            onFilterChange('alphabeticalSort', '');
            onFilterChange('dateSort', '');
        }
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-3.5 md:px-4 py-2 sm:py-2.5 transition-colors duration-300">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2">
                {/* Search Bar - Full width on mobile/tablet, flexible on large screens */}
                <div className="flex-1 min-w-0">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search applications by applicant or email..."
                        className="w-full"
                        inputClassName="h-8.5 sm:h-8 text-xs pl-8 sm:pl-9 border-blue-400 dark:border-blue-500/80 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 rounded-lg shadow-xs"
                    />
                </div>

                {/* Filter Controls: Clean 2-column grid on mobile (<sm), flex wrap on tablet (sm-lg), inline flex on desktop (lg+) */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-1.5 sm:gap-2">
                    {/* Establishment Select */}
                    <div className="relative col-span-1 sm:w-auto">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <select
                            aria-label="Filter by establishment"
                            value={filters.establishment}
                            onChange={(e) =>
                                onFilterChange('establishment', e.target.value)
                            }
                            className="w-full sm:w-auto sm:min-w-[145px] h-8.5 sm:h-8 pl-8 pr-7 text-[11px] sm:text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer truncate"
                        >
                            <option value="">All Establishments</option>
                            <option value="bus_terminal">Bus Terminal</option>
                            <option value="public_market">Public Market</option>
                            <option value="public_gymnasium">
                                Public Gymnasium
                            </option>
                            <option value="lambago_cafe_barangay_6">
                                Lambago Cafe (Brgy 6)
                            </option>
                            <option value="lambago_cafe_barangay_3">
                                Lambago Cafe (Brgy 3)
                            </option>
                            <option value="memory_square">Memory Square</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* Status Select */}
                    <div className="relative col-span-1 sm:w-auto">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <Filter className="w-3.5 h-3.5" />
                        </div>
                        <select
                            aria-label="Filter by application status"
                            value={filters.applicationStatus}
                            onChange={(e) =>
                                onFilterChange(
                                    'applicationStatus',
                                    e.target.value,
                                )
                            }
                            className="w-full sm:w-auto sm:min-w-[130px] h-8.5 sm:h-8 pl-8 pr-7 text-[11px] sm:text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer truncate"
                        >
                            <option value="">All Statuses</option>
                            <option value="draft">Draft</option>
                            <option value="under_review">Under Review</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="cancelled">Cancelled (Raffle Lost)</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* Unified Sort Control */}
                    <div
                        className={`relative ${
                            hasActiveFilters ? 'col-span-1' : 'col-span-2'
                        } sm:col-span-1 sm:w-auto`}
                    >
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <ArrowUpDown className="w-3.5 h-3.5" />
                        </div>
                        <select
                            aria-label="Sort applications"
                            value={currentSortValue}
                            onChange={(e) => handleSortChange(e.target.value)}
                            className="w-full sm:w-auto sm:min-w-[145px] h-8.5 sm:h-8 pl-8 pr-7 text-[11px] sm:text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer truncate"
                        >
                            <option value="">
                                Sort by: Needs Action First (Default)
                            </option>
                            <option value="name_asc">Name (A to Z)</option>
                            <option value="name_desc">Name (Z to A)</option>
                            <option value="date_desc">
                                Date (Newest First)
                            </option>
                            <option value="date_asc">
                                Date (Oldest First)
                            </option>
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <svg
                                className="w-3.5 h-3.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>
                    </div>

                    {/* Reset Button */}
                    {hasActiveFilters && onResetFilters && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onResetFilters}
                            className="col-span-1 sm:w-auto h-8.5 sm:h-8 px-2.5 text-[11px] sm:text-xs text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white border border-slate-300/80 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 justify-center shadow-xs"
                        >
                            <RotateCcw className="w-3 h-3 mr-1 text-slate-400 dark:text-slate-500" />
                            Reset
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

