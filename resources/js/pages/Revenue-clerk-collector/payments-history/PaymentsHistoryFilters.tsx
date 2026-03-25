import { Search } from 'lucide-react';

import EstablishmentFilter from '@/components/Filters/EstablishmentFilter';
import { Input } from '@/components/ui/input';
import type { PaymentFilters } from './payment_types';

interface PaymentsHistoryFiltersProps {
    filters: PaymentFilters;
    onFilterChange: (key: string, value: string) => void;
}

export default function PaymentsHistoryFilters({
    filters,
    onFilterChange,
}: PaymentsHistoryFiltersProps) {
    return (
        <div className="w-full border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 py-4 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Search Bar */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by reference, vendor, email, stall number (e.g., GYM-8), or establishment..."
                        value={filters.search}
                        onChange={(e) =>
                            onFilterChange('search', e.target.value)
                        }
                        className="pl-10 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 focus:ring-blue-500/20 focus:border-blue-500 transition-colors duration-300"
                    />
                </div>

                {/* Status Filter */}
                <select
                    value={filters.statusFilter}
                    onChange={(e) =>
                        onFilterChange('statusFilter', e.target.value)
                    }
                    className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-sm focus:ring-blue-500/20 focus:border-blue-500 transition-colors duration-300"
                >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                </select>

                {/* Type Filter */}
                <select
                    value={filters.typeFilter}
                    onChange={(e) =>
                        onFilterChange('typeFilter', e.target.value)
                    }
                    className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-sm focus:ring-blue-500/20 focus:border-blue-500 transition-colors duration-300"
                >
                    <option value="all">All Types</option>
                    <option value="rental">Rental</option>
                    <option value="water_billing">Water Billing</option>
                </select>

                {/* Establishment Filter */}
                <EstablishmentFilter
                    value={filters.establishment || ''}
                    onChange={(value) => onFilterChange('establishment', value)}
                />
            </div>
        </div>
    );
}
