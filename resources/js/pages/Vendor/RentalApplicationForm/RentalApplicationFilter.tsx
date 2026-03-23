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
import {
    AlertCircle,
    CheckCircle,
    Download,
    FileDown,
    FileSpreadsheet,
    XCircle,
} from 'lucide-react';

interface RentalApplicationFilterProps {
    searchTerm: string;
    setSearchTerm: (value: string) => void;
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    paymentStatusFilter: string;
    setPaymentStatusFilter: (value: string) => void;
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
        color: 'yellow' as const,
    },
    {
        value: 'under_review',
        label: 'Under Review',
        icon: <AlertCircle className="w-4 h-4" />,
        color: 'blue' as const,
    },
    {
        value: 'approved',
        label: 'Approved',
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'green' as const,
    },
    {
        value: 'rejected',
        label: 'Rejected',
        icon: <XCircle className="w-4 h-4" />,
        color: 'red' as const,
    },
];

const paymentStatusOptions = [
    {
        value: 'full_pay',
        label: 'Full Pay',
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'green' as const,
    },
    {
        value: 'partial_pay',
        label: 'Partial Pay',
        icon: <AlertCircle className="w-4 h-4" />,
        color: 'yellow' as const,
    },
];

export default function RentalApplicationFilter({
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    paymentStatusFilter,
    setPaymentStatusFilter,
    dateSortFilter,
    setDateSortFilter,
    onExportCSV,
    onExportPDF,
}: RentalApplicationFilterProps) {
    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-3 py-2 sm:py-3 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                <SearchBarFilter
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search by application number, stall, or name..."
                    className="w-full"
                />
                <StatusFilter
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={rentalStatusOptions}
                    emptyLabel="All Status"
                />
                <StatusFilter
                    value={paymentStatusFilter}
                    onChange={setPaymentStatusFilter}
                    options={paymentStatusOptions}
                    emptyLabel="All Payment Status"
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
