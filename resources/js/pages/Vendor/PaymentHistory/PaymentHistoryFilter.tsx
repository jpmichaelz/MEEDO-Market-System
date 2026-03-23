import {
    AlertCircle,
    CheckCircle,
    Download,
    FileDown,
    FileSpreadsheet,
} from 'lucide-react';

import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PaymentHistoryFilterProps {
    searchTerm: string;
    setSearchTerm: (value: string) => void;
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    paymentTypeFilter: string;
    setPaymentTypeFilter: (value: string) => void;
    dateSortFilter: '' | 'asc' | 'desc';
    setDateSortFilter: (value: '' | 'asc' | 'desc') => void;
    onExportCSV: () => void;
    onExportPDF: () => void;
}

const paymentStatusOptions = [
    {
        value: 'full_paid',
        label: 'Full Paid',
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'green' as const,
    },
    {
        value: 'partial',
        label: 'Partial',
        icon: <AlertCircle className="w-4 h-4" />,
        color: 'yellow' as const,
    },
];

export default function PaymentHistoryFilter({
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    dateSortFilter,
    setDateSortFilter,
    onExportCSV,
    onExportPDF,
}: PaymentHistoryFilterProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-3 py-2 sm:py-3 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                <SearchBarFilter
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search by payment ID, stall, or amount..."
                    className="w-full"
                />
                <StatusFilter
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={paymentStatusOptions}
                    emptyLabel="All Status"
                />

                <DateSortFilter
                    value={dateSortFilter}
                    onChange={setDateSortFilter}
                    label="Date"
                />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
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
        </div>
    );
}
