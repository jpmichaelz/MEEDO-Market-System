import { AnimatePresence, motion } from 'framer-motion';
import {
    Calendar,
    ChevronDown,
    RotateCcw,
    Search,
    SlidersHorizontal,
    X,
} from 'lucide-react';
import React from 'react';

import { Badge } from '@/components/ui/badge';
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
    const handleSetDatePreset = (preset: 'today' | '7days' | '30days' | 'clear') => {
        const today = new Date();
        const formatDate = (d: Date) => d.toISOString().split('T')[0];

        if (preset === 'today') {
            const str = formatDate(today);
            onStartDateChange(str);
            onEndDateChange(str);
        } else if (preset === '7days') {
            const past = new Date();
            past.setDate(today.getDate() - 7);
            onStartDateChange(formatDate(past));
            onEndDateChange(formatDate(today));
        } else if (preset === '30days') {
            const past = new Date();
            past.setDate(today.getDate() - 30);
            onStartDateChange(formatDate(past));
            onEndDateChange(formatDate(today));
        } else {
            onStartDateChange('');
            onEndDateChange('');
        }
    };

    const activeFiltersCount = [
        Boolean(searchTerm),
        Boolean(selectedAction),
        Boolean(selectedSubjectType),
        Boolean(selectedUser),
        Boolean(startDate || endDate),
    ].filter(Boolean).length;

    return (
        <div className="border-b border-slate-200/90 dark:border-slate-800 px-3.5 sm:px-4 py-2.5 bg-slate-50/70 dark:bg-[#131824] transition-colors">
            <div className="flex flex-col gap-2">
                {/* Search Bar + Controls Toolbar */}
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
                    {/* Search Field */}
                    <div className="relative w-full sm:max-w-md flex-1">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                        <Input
                            type="text"
                            aria-label="Search activity logs"
                            placeholder="Search logs by keyword, description, or subject..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && onApplyFilters()}
                            className="h-8.5 text-xs pl-8.5 pr-7 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-lg shadow-2xs w-full text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                aria-label="Clear search input"
                                onClick={() => onSearchChange('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded-full cursor-pointer"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 justify-end flex-wrap">
                        <Button
                            size="sm"
                            onClick={onApplyFilters}
                            className="h-8.5 px-3.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer active:scale-95 transition-all flex-1 sm:flex-none justify-center"
                        >
                            <Search className="h-3.5 w-3.5 mr-1" />
                            Search
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onToggleShowFilters}
                            className={`h-8.5 px-3 text-xs font-bold rounded-lg border transition-all cursor-pointer flex-1 sm:flex-none justify-center shadow-2xs ${
                                showFilters || hasActiveFilters
                                    ? 'border-blue-500 bg-blue-50/90 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-700 ring-1 ring-blue-500/20'
                                    : 'border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5 mr-1 text-slate-500 dark:text-slate-400" />
                            <span>Filters</span>
                            {activeFiltersCount > 0 && (
                                <Badge className="ml-1 h-4.5 px-1.5 text-[9px] font-extrabold rounded-full bg-blue-600 text-white border-0 shadow-2xs">
                                    {activeFiltersCount}
                                </Badge>
                            )}
                            <ChevronDown
                                className={`h-3.5 w-3.5 ml-1 text-slate-400 transition-transform duration-200 ${
                                    showFilters ? 'rotate-180' : ''
                                }`}
                            />
                        </Button>

                        {hasActiveFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onResetFilters}
                                className="h-8 px-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                            >
                                <RotateCcw className="h-3 w-3 mr-1" />
                                Reset
                            </Button>
                        )}
                    </div>
                </div>

                {/* Collapsible Advanced Filters */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="overflow-hidden"
                        >
                            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                                    {/* Action Select */}
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Action Type
                                        </Label>
                                        <Select
                                            value={selectedAction || 'ALL_ACTIONS'}
                                            onValueChange={(val) =>
                                                onActionChange(
                                                    val === 'ALL_ACTIONS' ? '' : val,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="h-8 text-xs rounded-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 w-full">
                                                <SelectValue placeholder="All Actions" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ALL_ACTIONS">
                                                    All Actions
                                                </SelectItem>
                                                {Object.entries(filters.actions).map(
                                                    ([value, label]) => (
                                                        <SelectItem
                                                            key={value}
                                                            value={value}
                                                        >
                                                            {label}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Subject Type Select */}
                                    <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Target Entity
                                        </Label>
                                        <Select
                                            value={selectedSubjectType || 'ALL_SUBJECTS'}
                                            onValueChange={(val) =>
                                                onSubjectTypeChange(
                                                    val === 'ALL_SUBJECTS' ? '' : val,
                                                )
                                            }
                                        >
                                            <SelectTrigger className="h-8 text-xs rounded-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 w-full">
                                                <SelectValue placeholder="All Subjects" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ALL_SUBJECTS">
                                                    All Subject Types
                                                </SelectItem>
                                                {filters.subject_types.map((type) => (
                                                    <SelectItem
                                                        key={type.value}
                                                        value={type.value}
                                                    >
                                                        {type.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* User Select */}
                                    {canViewAll && (
                                        <div className="space-y-1">
                                            <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                User / Actor
                                            </Label>
                                            <Select
                                                value={selectedUser || 'ALL_USERS'}
                                                onValueChange={(val) =>
                                                    onUserChange(
                                                        val === 'ALL_USERS' ? '' : val,
                                                    )
                                                }
                                            >
                                                <SelectTrigger className="h-8 text-xs rounded-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 w-full">
                                                    <SelectValue placeholder="All Users" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="ALL_USERS">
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
                                        <Label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                            Date Range (From / To)
                                        </Label>
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <Input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) =>
                                                    onStartDateChange(e.target.value)
                                                }
                                                className="h-8 text-xs rounded-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 px-2"
                                            />
                                            <Input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) =>
                                                    onEndDateChange(e.target.value)
                                                }
                                                className="h-8 text-xs rounded-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 px-2"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Date Quick Presets - Horizontal scrollable on mobile */}
                                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                                    <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 flex-shrink-0">
                                        <Calendar className="w-3 h-3" />
                                        Presets:
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleSetDatePreset('today')}
                                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0 cursor-pointer"
                                    >
                                        Today
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleSetDatePreset('7days')}
                                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0 cursor-pointer"
                                    >
                                        Last 7 Days
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleSetDatePreset('30days')}
                                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0 cursor-pointer"
                                    >
                                        Last 30 Days
                                    </button>
                                    {(startDate || endDate) && (
                                        <button
                                            type="button"
                                            onClick={() => handleSetDatePreset('clear')}
                                            className="text-[10px] font-medium px-2 py-0.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex-shrink-0 cursor-pointer"
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
