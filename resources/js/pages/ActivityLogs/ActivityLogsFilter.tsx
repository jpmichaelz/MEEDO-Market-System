import { AnimatePresence, motion } from 'framer-motion';
import { Filter, RotateCcw, Search } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { FilterOptions } from './types';

interface ActivityLogsFilterProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    selectedAction: string;
    onActionChange: (value: string) => void;
    selectedSubjectType: string;
    onSubjectTypeChange: (value: string) => void;
    selectedUser: string;
    onUserChange: (value: string) => void;
    startDate: string;
    onStartDateChange: (value: string) => void;
    endDate: string;
    onEndDateChange: (value: string) => void;
    showFilters: boolean;
    onToggleShowFilters: () => void;
    hasActiveFilters: boolean;
    filters: FilterOptions;
    canViewAll: boolean;
    onApplyFilters: () => void;
    onResetFilters: () => void;
}

export const ActivityLogsFilter: React.FC<ActivityLogsFilterProps> = ({
    searchTerm,
    onSearchChange,
    selectedAction,
    onActionChange,
    selectedSubjectType,
    onSubjectTypeChange,
    selectedUser,
    onUserChange,
    startDate,
    onStartDateChange,
    endDate,
    onEndDateChange,
    showFilters,
    onToggleShowFilters,
    hasActiveFilters,
    filters,
    canViewAll,
    onApplyFilters,
    onResetFilters,
}) => {
    return (
        <div className="border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-3.5 md:px-4 py-2 sm:py-2.5 bg-white dark:bg-slate-950">
            <div className="flex flex-col gap-2.5">
                {/* Search Row + Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
                    <div className="relative w-full sm:max-w-md flex-1">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-600 dark:text-blue-400 pointer-events-none" />
                        <Input
                            type="text"
                            placeholder="Search logs by description, subject, or keywords..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === 'Enter' && onApplyFilters()
                            }
                            className="h-8 text-xs pl-8 sm:pl-9 border-blue-400 dark:border-blue-500/80 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 rounded-lg shadow-xs"
                        />
                    </div>

                    <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end">
                        <Button
                            size="sm"
                            onClick={onApplyFilters}
                            className="h-8 px-3 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-2xs cursor-pointer active:scale-95 transition-all"
                        >
                            <Search className="h-3.5 w-3.5 mr-1" />
                            Search
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onToggleShowFilters}
                            className={`h-8 px-2.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                                showFilters || hasActiveFilters
                                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                            <Filter className="h-3.5 w-3.5 mr-1 text-slate-500" />
                            {showFilters ? 'Hide Filters' : 'More Filters'}
                            {hasActiveFilters && (
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 ml-1" />
                            )}
                        </Button>

                        {hasActiveFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onResetFilters}
                                className="h-8 px-2 text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg"
                            >
                                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                                Reset
                            </Button>
                        )}
                    </div>
                </div>

                {/* Expandable Advanced Filters */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                                duration: 0.22,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="overflow-hidden"
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                                {/* Action Select */}
                                <div className="space-y-1">
                                    <Label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                        Action Type
                                    </Label>
                                    <Select
                                        value={selectedAction}
                                        onValueChange={onActionChange}
                                    >
                                        <SelectTrigger className="h-8 text-xs rounded-lg border-slate-200 dark:border-slate-700">
                                            <SelectValue placeholder="All Actions" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">
                                                All Actions
                                            </SelectItem>
                                            {Object.entries(
                                                filters.actions,
                                            ).map(([value, label]) => (
                                                <SelectItem
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Subject Type Select */}
                                <div className="space-y-1">
                                    <Label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                        Entity / Subject
                                    </Label>
                                    <Select
                                        value={selectedSubjectType}
                                        onValueChange={onSubjectTypeChange}
                                    >
                                        <SelectTrigger className="h-8 text-xs rounded-lg border-slate-200 dark:border-slate-700">
                                            <SelectValue placeholder="All Subject Types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">
                                                All Subject Types
                                            </SelectItem>
                                            {filters.subject_types.map(
                                                (type) => (
                                                    <SelectItem
                                                        key={type.value}
                                                        value={type.value}
                                                    >
                                                        {type.label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* User Select */}
                                {canViewAll && (
                                    <div className="space-y-1">
                                        <Label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                            User / Operator
                                        </Label>
                                        <Select
                                            value={selectedUser}
                                            onValueChange={onUserChange}
                                        >
                                            <SelectTrigger className="h-8 text-xs rounded-lg border-slate-200 dark:border-slate-700">
                                                <SelectValue placeholder="All Users" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="">
                                                    All Users
                                                </SelectItem>
                                                {filters.users.map((user) => (
                                                    <SelectItem
                                                        key={user.value}
                                                        value={user.value.toString()}
                                                    >
                                                        {user.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                {/* Date Range */}
                                <div className="space-y-1">
                                    <Label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                        Date From
                                    </Label>
                                    <Input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) =>
                                            onStartDateChange(e.target.value)
                                        }
                                        className="h-8 text-xs rounded-lg border-slate-200 dark:border-slate-700"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
