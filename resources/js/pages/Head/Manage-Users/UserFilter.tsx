import { Search } from 'lucide-react';
import { useMemo } from 'react';

import { Input } from '@/components/ui/input';
import type { Filters, User } from './types';

const ROLE_TABS = [
    { value: '', label: 'All Users' },
    { value: 'market_supervisor', label: 'Supervisor' },
    { value: 'revenue_clerk_collector', label: 'RCC' },
    { value: 'vendor', label: 'Vendor' },
    { value: 'head', label: 'Head' },
];

interface UserFilterProps {
    filters: Filters;
    users: User[];
    onFilterChange: (key: keyof Filters, value: string) => void;
}

export default function UserFilter({
    filters,
    users,
    onFilterChange,
}: UserFilterProps) {
    const supervisors = useMemo(
        () => users.filter((u) => u.role === 'market_supervisor'),
        [users],
    );

    return (
        <div className="border-b border-slate-200 dark:border-gray-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3">
            {/* Quick Role Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200/80 dark:border-gray-800 pb-3">
                {ROLE_TABS.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => onFilterChange('role', tab.value)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            filters.role === tab.value
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Search Input & Supervisor Dropdown */}
            <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500" />
                    <Input
                        placeholder="Search users by name, email..."
                        className="pl-9 h-9 bg-white dark:bg-slate-800 border-slate-200 dark:border-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500/20 text-xs sm:text-sm rounded-lg"
                        value={filters.search}
                        onChange={(e) =>
                            onFilterChange('search', e.target.value)
                        }
                    />
                </div>

                <select
                    value={filters.supervisor_id}
                    onChange={(e) =>
                        onFilterChange('supervisor_id', e.target.value)
                    }
                    className="h-9 min-w-[170px] rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-slate-800 px-3 py-1 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                    <option value="">All Supervisors</option>
                    {supervisors.map((sup) => (
                        <option key={sup.user_id} value={sup.user_id}>
                            {sup.first_name} {sup.last_name}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
