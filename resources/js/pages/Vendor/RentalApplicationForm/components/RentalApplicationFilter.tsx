import {
    AlertCircle,
    CheckCircle,
    Clock,
    Download,
    FileDown,
    FileSpreadsheet,
    ListFilter,
    RotateCcw,
    Search,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface RentalApplicationFilterProps {
    searchTerm: string;
    setSearchTerm: (value: string) => void;
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    dateSortFilter: '' | 'asc' | 'desc';
    setDateSortFilter: (value: '' | 'asc' | 'desc') => void;
    onExportCSV: () => void;
    onExportPDF: () => void;
}

const rentalStatusOptions = [
    {
        value: 'pending',
        label: 'Pending',
        icon: <AlertCircle className="w-4 h-4" />,
    },
    {
        value: 'under_review',
        label: 'Under Review',
        icon: <Clock className="w-4 h-4" />,
    },
    {
        value: 'approved',
        label: 'Approved',
        icon: <CheckCircle className="w-4 h-4" />,
    },
    {
        value: 'rejected',
        label: 'Rejected',
        icon: <XCircle className="w-4 h-4" />,
    },
];

const dateSortOptions = [
    {
        value: '',
        label: 'Default',
    },
    {
        value: 'asc',
        label: 'Oldest First',
    },
    {
        value: 'desc',
        label: 'Newest First',
    },
];

export default function RentalApplicationFilter({
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    dateSortFilter,
    setDateSortFilter,
    onExportCSV,
    onExportPDF,
}: RentalApplicationFilterProps) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const handleStatusChange = (value: string) => {
        setStatusFilter(value === statusFilter ? 'all' : value);
        setIsFilterOpen(false);
    };

    const handleDateSortChange = (value: '' | 'asc' | 'desc') => {
        setDateSortFilter(value);
        setIsFilterOpen(false);
    };

    const resetFilters = () => {
        setStatusFilter('all');
        setDateSortFilter('');
        setSearchTerm('');
        setIsFilterOpen(false);
    };

    const hasActiveFilters =
        (statusFilter && statusFilter !== 'all') || dateSortFilter !== '';

    return (
        <div className="bg-white dark:bg-[#111622] rounded-xl border border-slate-200 dark:border-slate-800 px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] transition-colors duration-300">
            <div className="flex items-center gap-2">
                {/* Search Bar - Flexible on all viewports */}
                <div className="relative flex-1 min-w-0">
                    <label htmlFor="rental-application-search" className="sr-only">
                        Search rental applications
                    </label>
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
                    <input
                        id="rental-application-search"
                        type="text"
                        aria-label="Search rental applications"
                        placeholder="Search by application #, stall, or vendor..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 h-8.5 sm:h-9 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-colors duration-200"
                    />
                </div>

                {/* Filter Dropdown */}
                <DropdownMenu
                    open={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                >
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            size="sm"
                            className={`h-8.5 sm:h-9 px-3 text-xs sm:text-sm shrink-0 flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-xs ${
                                hasActiveFilters
                                    ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40'
                                    : 'text-slate-700 dark:text-slate-200'
                            }`}
                        >
                            <ListFilter className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span>Filters</span>
                            {hasActiveFilters && (
                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="w-[calc(100vw-2rem)] sm:w-80 max-w-sm"
                    >
                        {/* Status Filter Column */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 p-2">
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    Status
                                </div>
                                <DropdownMenuItem
                                    onClick={() => handleStatusChange('all')}
                                    className={`cursor-pointer ${!statusFilter || statusFilter === 'all' ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                >
                                    All Status
                                </DropdownMenuItem>
                                {rentalStatusOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleStatusChange(option.value)
                                        }
                                        className={`cursor-pointer flex items-center gap-2 ${statusFilter === option.value ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                    >
                                        {option.icon}
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>

                            {/* Date Sort Column */}
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    Date Sort
                                </div>
                                {dateSortOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleDateSortChange(
                                                option.value as
                                                    | ''
                                                    | 'asc'
                                                    | 'desc',
                                            )
                                        }
                                        className={`cursor-pointer ${dateSortFilter === option.value ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                    >
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        </div>

                        {/* Reset and Export Actions */}
                        <div className="border-t border-slate-200 dark:border-slate-700 p-2 flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetFilters}
                                className="flex items-center gap-2 flex-1"
                            >
                                <RotateCcw className="w-3 h-3" />
                                Reset
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex items-center gap-2 flex-1"
                                    >
                                        <Download className="w-3 h-3" />
                                        Export
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={onExportCSV}>
                                        <FileSpreadsheet className="w-4 h-4 mr-2" />
                                        Export as CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={onExportPDF}>
                                        <FileDown className="w-4 h-4 mr-2" />
                                        Export as PDF
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
