import { Search } from 'lucide-react';
import { useMemo } from 'react';

import { Input } from '@/components/ui/input';
import type { Filters, User } from './types';

const ROLE_OPTIONS = [
    { value: '', label: 'All Roles' },
    { value: 'vendor', label: 'Vendors' },
    { value: 'market_supervisor', label: 'Market Supervisors' },
    { value: 'accountant_officer', label: 'Revenue Collectors' },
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
        <div className="border-b bg-gray-50/50 px-6 py-4">
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                        placeholder="Search by name or email..."
                        className="pl-10 bg-white border-gray-200 focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-blue-400"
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
                    className="h-10 min-w-[180px] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1"
                >
                    <option value="">All Supervisors</option>
                    {supervisors.map((sup) => (
                        <option key={sup.user_id} value={sup.user_id}>
                            {sup.first_name} {sup.last_name}
                        </option>
                    ))}
                </select>

                <select
                    value={filters.role}
                    onChange={(e) => onFilterChange('role', e.target.value)}
                    className="h-10 min-w-[180px] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-1"
                >
                    {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
