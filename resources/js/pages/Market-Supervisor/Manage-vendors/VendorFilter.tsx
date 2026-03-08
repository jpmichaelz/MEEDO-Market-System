import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowDown, CheckCircle, Clock, Search, X } from 'lucide-react';
import type { Filters, vendor } from './type';

interface VendorFilterProps {
    filters: Filters;
    users: vendor[];
    onFilterChange: (key: keyof Filters, value: string) => void;
}

export default function VendorFilter({
    filters,
    onFilterChange,
}: VendorFilterProps) {
    const toggleSort = () => {
        // Toggle between asc, desc, and off
        const currentSort = filters.sort;
        let nextSort;
        if (currentSort === 'asc') {
            nextSort = 'desc';
        } else if (currentSort === 'desc') {
            nextSort = '';
        } else {
            nextSort = 'asc';
        }
        onFilterChange('sort', nextSort);
    };

    const toggleApprovalStatus = () => {
        // Toggle between all, pending, approved
        const currentStatus = filters.approval_status;
        let nextStatus;
        if (currentStatus === '' || currentStatus === 'all') {
            nextStatus = 'pending';
        } else if (currentStatus === 'pending') {
            nextStatus = 'approved';
        } else {
            nextStatus = '';
        }
        onFilterChange('approval_status', nextStatus);
    };

    return (
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 px-6 py-4 backdrop-blur-md transition-colors duration-300">
            <div className="flex items-center gap-4">
                {/* Modern Search Input */}
                <div className="relative flex-1 group">
                    <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400" />
                    <Input
                        placeholder="Search vendors by name or email..."
                        className="h-10 pl-10 pr-10 rounded-xl border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-white transition-all focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-500/20 focus:border-blue-500 dark:focus:border-blue-400 text-sm shadow-sm"
                        value={filters.search}
                        onChange={(e) =>
                            onFilterChange('search', e.target.value)
                        }
                    />
                    {filters.search && (
                        <button
                            onClick={() => onFilterChange('search', '')}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>

                {/* Approval Status Filter */}
                <Button
                    variant="outline"
                    onClick={toggleApprovalStatus}
                    className={`h-8 px-3 rounded-lg border-slate-200 dark:border-slate-700 transition-all duration-300 shadow-sm text-sm
                        ${
                            filters.approval_status === 'pending'
                                ? 'bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/50'
                                : filters.approval_status === 'approved'
                                  ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50'
                                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                >
                    {filters.approval_status === 'pending' ? (
                        <Clock className="size-4 mr-2" />
                    ) : filters.approval_status === 'approved' ? (
                        <CheckCircle className="size-4 mr-2" />
                    ) : (
                        <CheckCircle className="size-4 mr-2 opacity-50" />
                    )}
                    <span className="text-xs font-semibold">
                        {filters.approval_status === 'pending'
                            ? 'Pending'
                            : filters.approval_status === 'approved'
                              ? 'Approved'
                              : 'Status'}
                    </span>
                </Button>

                {/* A-Z Sort Button */}
                <Button
                    variant="outline"
                    onClick={toggleSort}
                    className={`h-10 rounded-xl px-5 border-slate-200 dark:border-slate-700 transition-all duration-300 shadow-sm
                        ${
                            filters.sort === 'asc' || filters.sort === 'desc'
                                ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50'
                                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                >
                    <ArrowDown className="size-4 mr-2" />
                    <span className="text-sm font-semibold tracking-wide">
                        {filters.sort === 'asc'
                            ? 'A-Z'
                            : filters.sort === 'desc'
                              ? 'Z-A'
                              : 'Sort'}
                    </span>
                </Button>
            </div>
        </div>
    );
}
