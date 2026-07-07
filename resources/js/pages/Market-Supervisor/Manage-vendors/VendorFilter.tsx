import {
    AlertCircle,
    CheckCircle,
    Download,
    FileSpreadsheet,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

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
                <div className="flex items-center self-end sm:self-center mt-0.5 sm:mt-0">
                    <Button
                        onClick={() =>
                            ExportDataHandler.handleExportClick(vendors, () =>
                                setIsExportModalOpen(true),
                            )
                        }
                        variant="ghost"
                        className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 shadow-sm transition-all duration-200 hover:bg-emerald-100 hover:text-emerald-800 hover:shadow-md dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-slate-800 dark:hover:text-emerald-200 cursor-pointer h-7 sm:h-8"
                    >
                        <Download className="h-3 w-3" />
                        <span>Export</span>
                    </Button>

                    <Dialog
                        open={isExportModalOpen}
                        onOpenChange={setIsExportModalOpen}
                    >
                        <DialogContent className="gap-0 overflow-hidden border border-emerald-100 p-0 shadow-lg sm:max-w-md dark:border-emerald-900/40">
                            <div className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />

                            <div className="space-y-5 p-5 sm:p-6">
                                <DialogHeader className="space-y-4 text-left">
                                    <div className="flex items-start gap-3.5">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-sm">
                                            <FileSpreadsheet className="h-5 w-5 text-white" />
                                        </div>
                                        <div className="min-w-0 space-y-1 pt-0.5">
                                            <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-white">
                                                Export vendor data
                                            </DialogTitle>
                                            <DialogDescription className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                                Download the current vendor list
                                                as a CSV spreadsheet file.
                                            </DialogDescription>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                                        <span className="text-sm text-slate-600 dark:text-slate-400">
                                            Records to export
                                        </span>
                                        <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-semibold tabular-nums text-emerald-700 shadow-sm dark:bg-slate-900 dark:text-emerald-300">
                                            {vendors.length} vendor
                                            {vendors.length !== 1 ? 's' : ''}
                                        </span>
                                    </div>
                                </DialogHeader>

                                <DialogFooter className="grid grid-cols-2 gap-3">
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            setIsExportModalOpen(false)
                                        }
                                        className="h-10 cursor-pointer rounded-lg text-sm"
                                    >
                                        Cancel
                                    </Button>

                                    <Button
                                        onClick={() => {
                                            ExportDataHandler.exportVendorsToCSV(
                                                vendors,
                                            );
                                            setIsExportModalOpen(false);
                                        }}
                                        className="h-10 cursor-pointer rounded-lg bg-emerald-600 text-sm text-white hover:bg-emerald-700"
                                    >
                                        <Download className="mr-2 h-4 w-4" />
                                        Export CSV
                                    </Button>
                                </DialogFooter>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </div>
    );
}
