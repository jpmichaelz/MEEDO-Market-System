import { Filter, Search } from 'lucide-react';
import React from 'react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface MaintenanceFiltersProps {
    statusFilter?: string;
    priorityFilter?: string;
    searchQuery: string;
    onSearchQueryChange: (query: string) => void;
    onSearchSubmit: (e: React.FormEvent) => void;
    onFilterChange: (key: string, value: string) => void;
}

export const MaintenanceFilters: React.FC<MaintenanceFiltersProps> = ({
    statusFilter = 'all',
    priorityFilter = 'all',
    searchQuery,
    onSearchQueryChange,
    onSearchSubmit,
    onFilterChange,
}) => {
    return (
        <div className="bg-white dark:bg-[#111622] rounded-xl border border-slate-200 dark:border-slate-800 p-2 sm:p-2.5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between transition-colors duration-300">
            {/* Status Filter Tabs (Horizontal Scrollable on Mobile) */}
            <div role="tablist" aria-label="Maintenance Status Filter" className="flex items-center gap-1 p-1 bg-slate-100/80 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-x-auto scrollbar-none">
                {[
                    { key: 'all', label: 'All' },
                    { key: 'pending', label: 'Pending' },
                    { key: 'in_progress', label: 'In Progress' },
                    { key: 'resolved', label: 'Resolved' },
                ].map((tab) => {
                    const isActive = (statusFilter || 'all') === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => onFilterChange('status', tab.key)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Search & Priority Filter */}
            <div className="flex items-center gap-2">
                <form onSubmit={onSearchSubmit} className="relative flex-1 sm:w-64 md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        type="text"
                        aria-label="Search maintenance tickets"
                        placeholder="Search ticket #, title, stall..."
                        value={searchQuery}
                        onChange={(e) => onSearchQueryChange(e.target.value)}
                        className="pl-9 text-xs h-9 sm:h-9.5 rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 focus-visible:ring-blue-500 shadow-2xs"
                    />
                </form>

                <Select
                    value={priorityFilter || 'all'}
                    onValueChange={(val) => onFilterChange('priority', val)}
                >
                    <SelectTrigger aria-label="Filter tickets by priority" className="h-9 sm:h-9.5 w-[120px] sm:w-[130px] text-xs rounded-lg bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 shadow-2xs shrink-0">
                        <Filter className="h-3.5 w-3.5 mr-1 text-slate-400" />
                        <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="urgent">🚨 Urgent</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
};
