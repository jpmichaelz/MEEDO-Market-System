import { AlertCircle, CheckCircle, Download, XCircle } from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import { ExportDataHandler } from './Handler/ExportData';
import type { vendor } from './type';

interface VendorFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        approvalStatus: string;
    };
    onFilterChange: (key: string, value: string) => void;
    vendors: vendor[];
}

export default function VendorFilter({
    filters,
    onFilterChange,
    vendors,
}: VendorFilterProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-2 sm:py-2.5 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 flex-1">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search vendors..."
                        className="w-full sm:w-64 md:w-72 flex-1 sm:flex-none"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="h-8 sm:h-9 px-2.5 text-xs"
                    />
                    <DateSortFilter
                        value={filters.dateSort}
                        onChange={(value) => onFilterChange('dateSort', value)}
                        label="Created"
                        className="h-8 sm:h-9 px-2.5 text-xs"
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
                                icon: <AlertCircle className="w-3.5 h-3.5" />,
                                color: 'yellow',
                            },
                            {
                                value: 'approved',
                                label: 'Approved',
                                icon: <CheckCircle className="w-3.5 h-3.5" />,
                                color: 'green',
                            },
                            {
                                value: 'rejected',
                                label: 'Rejected',
                                icon: <XCircle className="w-3.5 h-3.5" />,
                                color: 'red',
                            },
                        ]}
                        emptyLabel="Status"
                        className="h-8 sm:h-9 px-2.5 text-xs"
                    />
                </div>
                <div className="flex items-center self-end sm:self-center mt-1 sm:mt-0">
                    <Button
                        onClick={() =>
                            ExportDataHandler.exportVendorsToCSV(vendors)
                        }
                        variant="outline"
                        className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 shadow-sm transition-all duration-200 hover:bg-emerald-100 hover:shadow-md dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800 cursor-pointer h-8 sm:h-9"
                    >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export Data</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
