import { ArrowUpDown, FileText, RotateCcw, Store } from 'lucide-react';
import { useMemo } from 'react';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import { Button } from '@/components/ui/button';
import type { vendor } from './type';

interface VendorFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        approvalStatus: string;
        source?: string;
        loiStatus?: string;
    };
    onFilterChange: (key: string, value: string) => void;
    onResetFilters?: () => void;
    vendors?: vendor[];
}

export default function VendorFilter({
    filters,
    onFilterChange,
    onResetFilters,
}: VendorFilterProps) {
    const hasActiveFilters =
        Boolean(filters.search.trim()) ||
        Boolean(filters.alphabeticalSort) ||
        Boolean(filters.dateSort) ||
        Boolean(filters.approvalStatus) ||
        Boolean(filters.source) ||
        Boolean(filters.loiStatus);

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
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 flex-1 w-full">
                    {/* Full-width Search Input */}
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search vendors by name, email, contact, or stall..."
                        className="flex-1 min-w-[200px]"
                        inputClassName="h-8 text-xs pl-8 sm:pl-9 border-blue-400 dark:border-blue-500/80 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 rounded-lg shadow-xs"
                    />

                    {/* Registration Source Filter */}
                    <div className="relative shrink-0">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <Store className="w-3.5 h-3.5" />
                        </div>
                        <select
                            aria-label="Filter by registration source"
                            value={filters.source || ''}
                            onChange={(e) =>
                                onFilterChange('source', e.target.value)
                            }
                            className={`h-8 pl-8 pr-7 text-xs font-medium border rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer ${
                                filters.source
                                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600 text-blue-700 dark:text-blue-300 font-semibold'
                                    : 'bg-slate-50 dark:bg-slate-900 border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                        >
                            <option value="">Source: All</option>
                            <option value="walk_in">Walk-in / Imported</option>
                            <option value="online">Online Registered</option>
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

                    {/* LOI Status Filter */}
                    <div className="relative shrink-0">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <FileText className="w-3.5 h-3.5" />
                        </div>
                        <select
                            aria-label="Filter by Letter of Intent status"
                            value={filters.loiStatus || ''}
                            onChange={(e) =>
                                onFilterChange('loiStatus', e.target.value)
                            }
                            className={`h-8 pl-8 pr-7 text-xs font-medium border rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer ${
                                filters.loiStatus
                                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-400 dark:border-blue-600 text-blue-700 dark:text-blue-300 font-semibold'
                                    : 'bg-slate-50 dark:bg-slate-900 border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                        >
                            <option value="">LOI: All</option>
                            <option value="physical">
                                Physical LOI (Verified)
                            </option>
                            <option value="digital">
                                Digital LOI (Uploaded)
                            </option>
                            <option value="pending">Pending LOI Upload</option>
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
                    <div className="relative shrink-0">
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <ArrowUpDown className="w-3.5 h-3.5" />
                        </div>
                        <select
                            aria-label="Sort vendors"
                            value={currentSortValue}
                            onChange={(e) => handleSortChange(e.target.value)}
                            className="h-8 pl-8 pr-7 text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all duration-200 appearance-none cursor-pointer"
                        >
                            <option value="">Sort: Default</option>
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
                            variant="ghost"
                            size="sm"
                            onClick={onResetFilters}
                            className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white shrink-0 cursor-pointer"
                        >
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Reset
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
