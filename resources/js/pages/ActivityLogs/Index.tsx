import { Head, Link, usePage } from '@inertiajs/react';
import { Activity, Download, Filter, Search, Trash2, User } from 'lucide-react';
import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { PageProps } from '@/hooks/use-sidebar-state';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';

interface LogEntry {
    id: number;
    action: string;
    formatted_action: string;
    description: string;
    subject_name?: string;
    subject_id?: number;
    user: {
        id: number;
        username: string;
    };
    created_at: string;
    action_badge_color: string;
    is_critical: boolean;
}

interface FilterOptions {
    actions: Record<string, string>;
    subject_types: Array<{ value: string; label: string }>;
    users: Array<{ value: number; label: string }>;
}

interface ActivityLogsPageProps {
    logs: {
        data: LogEntry[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: FilterOptions;
    currentFilters: {
        action?: string;
        subject_type?: string;
        user_id?: number;
        start_date?: string;
        end_date?: string;
        search?: string;
    };
    permissions: {
        can_view_all: boolean;
        can_export: boolean;
        can_clear_logs: boolean;
    };
}

const ActivityLogsIndex: React.FC = () => {
    const { props } = usePage<PageProps & ActivityLogsPageProps>();
    const {
        logs,
        filters,
        currentFilters,
        permissions,
    }: ActivityLogsPageProps = props;

    const [searchTerm, setSearchTerm] = useState(currentFilters.search || '');
    const [selectedAction, setSelectedAction] = useState(
        currentFilters.action || '',
    );
    const [selectedSubjectType, setSelectedSubjectType] = useState(
        currentFilters.subject_type || '',
    );
    const [selectedUser, setSelectedUser] = useState(
        currentFilters.user_id?.toString() || '',
    );
    const [startDate, setStartDate] = useState(currentFilters.start_date || '');
    const [endDate, setEndDate] = useState(currentFilters.end_date || '');
    const [showFilters, setShowFilters] = useState(false);

    // Apply filters and redirect
    const applyFilters = () => {
        const queryParams = new URLSearchParams();

        if (searchTerm) queryParams.set('search', searchTerm);
        if (selectedAction) queryParams.set('action', selectedAction);
        if (selectedSubjectType) queryParams.set('subject_type', selectedSubjectType);
        if (selectedUser) queryParams.set('user_id', selectedUser);
        if (startDate) queryParams.set('start_date', startDate);
        if (endDate) queryParams.set('end_date', endDate);

        window.location.href = `/activity-logs?${queryParams.toString()}`;
    };

    // Clear filters
    const clearFilters = () => {
        setSearchTerm('');
        setSelectedAction('');
        setSelectedSubjectType('');
        setSelectedUser('');
        setStartDate('');
        setEndDate('');
        window.location.href = '/activity-logs';
    };

    // Export logs
    const exportLogs = () => {
        const queryParams = new URLSearchParams();

        if (searchTerm) queryParams.set('search', searchTerm);
        if (selectedAction) queryParams.set('action', selectedAction);
        if (selectedSubjectType) queryParams.set('subject_type', selectedSubjectType);
        if (selectedUser) queryParams.set('user_id', selectedUser);
        if (startDate) queryParams.set('start_date', startDate);
        if (endDate) queryParams.set('end_date', endDate);

        window.location.href = `/activity-logs/export?${queryParams.toString()}`;
    };

    // Clear old logs
    const clearOldLogs = () => {
        if (
            confirm(
                'Are you sure you want to clear old logs? This action cannot be undone.',
            )
        ) {
            const months = prompt(
                'Enter number of months to keep (e.g., 6 for logs older than 6 months):',
                '6',
            );
            if (months && !isNaN(Number(months))) {
                fetch('/activity-logs/clear', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                    body: JSON.stringify({ months: Number(months) }),
                })
                    .then((response) => response.json())
                    .then((data) => {
                        alert(data.message);
                        window.location.reload();
                    })
                    .catch((error) => {
                        console.error('Error:', error);
                        alert('Failed to clear logs');
                    });
            }
        }
    };

    // Get badge color class
    const getBadgeColorClass = (color: string) => {
        const colorMap: Record<string, string> = {
            green: 'bg-green-100 text-green-800',
            blue: 'bg-blue-100 text-blue-800',
            red: 'bg-red-100 text-red-800',
            emerald: 'bg-emerald-100 text-emerald-800',
            gray: 'bg-gray-100 text-gray-800',
        };
        return colorMap[color] || colorMap.gray;
    };

    return (
        <AuthenticatedLayout>
            <Head title="Activity Logs / Archive" />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100/80 dark:bg-[#0B0F17] min-h-screen">
                <div className="max-w-[1600px] mx-auto space-y-2 md:space-y-2.5">
                    <div className="bg-white dark:bg-[#161B26] rounded-xl border border-slate-200 dark:border-white/5 shadow-xs overflow-hidden p-2.5 sm:p-3">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 mb-2.5">
                            <div>
                                <h1 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                                    <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    Archive & Activity Logs
                                </h1>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                    {permissions.can_view_all
                                        ? 'View all system activity logs and audit trails'
                                        : 'View your activity logs'}
                                </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                                {permissions.can_export && (
                                    <Button
                                        onClick={exportLogs}
                                        variant="outline"
                                        size="sm"
                                        className="h-7.5 text-xs px-2.5"
                                    >
                                        <Download className="h-3.5 w-3.5 mr-1" />
                                        Export
                                    </Button>
                                )}
                                {permissions.can_clear_logs && (
                                    <Button
                                        onClick={clearOldLogs}
                                        variant="destructive"
                                        size="sm"
                                        className="h-7.5 text-xs px-2.5"
                                    >
                                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                                        Clear Old
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Search and Filters */}
                        <Card className="mb-2.5 shadow-none border border-slate-200 dark:border-slate-800">
                            <CardHeader className="p-2.5 pb-1">
                                <div className="flex justify-between items-center">
                                    <CardTitle className="text-xs font-semibold uppercase tracking-wide">
                                        Search & Filters
                                    </CardTitle>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 text-xs px-2"
                                        onClick={() =>
                                            setShowFilters(!showFilters)
                                        }
                                    >
                                        <Filter className="h-3 w-3 mr-1" />
                                        {showFilters ? 'Hide' : 'Show'} Filters
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="p-2.5 pt-1">
                                <div className="space-y-2">
                                    {/* Search */}
                                    <div className="flex items-center gap-1.5">
                                        <div className="flex-1">
                                            <Input
                                                type="text"
                                                placeholder="Search descriptions..."
                                                value={searchTerm}
                                                onChange={(e) =>
                                                    setSearchTerm(
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full h-8 text-xs"
                                            />
                                        </div>
                                        <Button size="sm" className="h-8 text-xs px-3" onClick={applyFilters}>
                                            <Search className="h-3.5 w-3.5 mr-1" />
                                            Search
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs px-2.5"
                                            onClick={clearFilters}
                                        >
                                            Clear
                                        </Button>
                                    </div>

                                    {/* Advanced Filters */}
                                    {showFilters && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                            <div>
                                                <Label htmlFor="action" className="text-[11px] font-semibold">
                                                    Action
                                                </Label>
                                                <Select
                                                    value={selectedAction}
                                                    onValueChange={
                                                        setSelectedAction
                                                    }
                                                >
                                                    <SelectTrigger className="h-7.5 text-xs">
                                                        <SelectValue placeholder="Select action" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="">
                                                            All Actions
                                                        </SelectItem>
                                                        {Object.entries(
                                                            filters.actions,
                                                        ).map(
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

                                            <div>
                                                <Label htmlFor="subject_type" className="text-[11px] font-semibold">
                                                    Subject Type
                                                </Label>
                                                <Select
                                                    value={selectedSubjectType}
                                                    onValueChange={
                                                        setSelectedSubjectType
                                                    }
                                                >
                                                    <SelectTrigger className="h-7.5 text-xs">
                                                        <SelectValue placeholder="Select type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="">
                                                            All Types
                                                        </SelectItem>
                                                        {filters.subject_types.map(
                                                            (type) => (
                                                                <SelectItem
                                                                    key={
                                                                        type.value
                                                                    }
                                                                    value={
                                                                        type.value
                                                                    }
                                                                >
                                                                    {type.label}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            {permissions.can_view_all && (
                                                <div>
                                                    <Label htmlFor="user_id" className="text-[11px] font-semibold">
                                                        User
                                                    </Label>
                                                    <Select
                                                        value={selectedUser}
                                                        onValueChange={
                                                            setSelectedUser
                                                        }
                                                    >
                                                        <SelectTrigger className="h-7.5 text-xs">
                                                            <SelectValue placeholder="Select user" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="">
                                                                All Users
                                                            </SelectItem>
                                                            {filters.users.map(
                                                                (user) => (
                                                                    <SelectItem
                                                                        key={
                                                                            user.value
                                                                        }
                                                                        value={user.value.toString()}
                                                                    >
                                                                        {
                                                                            user.label
                                                                        }
                                                                    </SelectItem>
                                                                ),
                                                            )}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            )}

                                            <div>
                                                <Label htmlFor="start_date" className="text-[11px] font-semibold">
                                                    Start Date
                                                </Label>
                                                <Input
                                                    type="date"
                                                    id="start_date"
                                                    value={startDate}
                                                    onChange={(e) =>
                                                        setStartDate(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="h-7.5 text-xs"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Logs Table */}
                        <Card className="shadow-none border border-slate-200 dark:border-slate-800 overflow-hidden">
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader className="bg-slate-50 dark:bg-slate-800/60">
                                            <TableRow>
                                                <TableHead className="h-8 px-2.5 py-1.5 text-xs font-semibold">
                                                    Action
                                                </TableHead>
                                                <TableHead className="h-8 px-2.5 py-1.5 text-xs font-semibold">
                                                    User
                                                </TableHead>
                                                <TableHead className="h-8 px-2.5 py-1.5 text-xs font-semibold">
                                                    Description
                                                </TableHead>
                                                <TableHead className="h-8 px-2.5 py-1.5 text-xs font-semibold">
                                                    Date & Time
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {logs.data.length === 0 ? (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={4}
                                                        className="text-center py-6 text-xs text-gray-500"
                                                    >
                                                        No activity logs found matching your criteria
                                                    </TableCell>
                                                </TableRow>
                                            ) : (
                                                logs.data.map((log) => (
                                                    <TableRow
                                                        key={log.id}
                                                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 text-xs border-b border-slate-100 dark:border-slate-800"
                                                    >
                                                        <TableCell className="px-2.5 py-1.5 font-medium">
                                                            <div className="flex items-center space-x-1.5">
                                                                <div
                                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                                        log.is_critical
                                                                            ? 'bg-red-500'
                                                                            : 'bg-blue-500'
                                                                    }`}
                                                                />
                                                                <Badge
                                                                    variant="outline"
                                                                    className={`text-[10px] px-1.5 py-0.2 ${getBadgeColorClass(
                                                                        log.action_badge_color,
                                                                    )}`}
                                                                >
                                                                    {
                                                                        log.formatted_action
                                                                    }
                                                                </Badge>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                                                            <div className="flex items-center space-x-1">
                                                                <User className="h-3 w-3 text-gray-400" />
                                                                <span>
                                                                    {log.user
                                                                        ?.username ||
                                                                        'System'}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-1.5 text-slate-800 dark:text-slate-200 max-w-md truncate">
                                                            {log.description}
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-1.5 text-slate-500 text-[11px] whitespace-nowrap">
                                                            {new Date(
                                                                log.created_at,
                                                            ).toLocaleString()}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Pagination */}
                        {logs.total > logs.per_page && (
                            <div className="flex items-center justify-between mt-2.5 text-xs text-slate-500">
                                <div>
                                    Showing {logs.data.length} of {logs.total} entries
                                </div>
                                <div className="flex items-center space-x-1">
                                    {logs.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-2.5 py-1 rounded text-xs transition-colors ${
                                                link.active
                                                    ? 'bg-blue-600 text-white font-medium'
                                                    : link.url
                                                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                                                      : 'opacity-50 pointer-events-none'
                                            }`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
};

export default ActivityLogsIndex;
