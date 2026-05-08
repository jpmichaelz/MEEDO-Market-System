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
import { Head, Link, usePage } from '@inertiajs/react';
import { Activity, Download, Filter, Search, Trash2, User } from 'lucide-react';
import React, { useState } from 'react';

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

    // Build query string for filters
    const buildQueryString = () => {
        const params = new URLSearchParams();

        if (searchTerm) params.set('search', searchTerm);
        if (selectedAction) params.set('action', selectedAction);
        if (selectedSubjectType)
            params.set('subject_type', selectedSubjectType);
        if (selectedUser) params.set('user_id', selectedUser);
        if (startDate) params.set('start_date', startDate);
        if (endDate) params.set('end_date', endDate);

        return params.toString();
    };

    // Apply filters
    const applyFilters = () => {
        const queryString = buildQueryString();
        window.location.href = `/activity-logs${queryString ? '?' + queryString : ''}`;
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
        const queryString = buildQueryString();
        window.location.href = `/activity-logs/export${queryString ? '?' + queryString : ''}`;
    };

    // Clear old logs
    const clearOldLogs = () => {
        if (
            confirm(
                'Are you sure you want to delete old activity logs? This action cannot be undone.',
            )
        ) {
            const months = prompt(
                'Delete logs older than how many months?',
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
            <Head title="Activity Logs" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    Activity Logs
                                </h1>
                                <p className="text-gray-600 mt-2">
                                    {permissions.can_view_all
                                        ? 'View all system activity logs'
                                        : 'View your activity logs'}
                                </p>
                            </div>

                            <div className="flex space-x-2">
                                {permissions.can_export && (
                                    <Button
                                        onClick={exportLogs}
                                        variant="outline"
                                        size="sm"
                                    >
                                        <Download className="h-4 w-4 mr-2" />
                                        Export
                                    </Button>
                                )}
                                {permissions.can_clear_logs && (
                                    <Button
                                        onClick={clearOldLogs}
                                        variant="destructive"
                                        size="sm"
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Clear Old
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Search and Filters */}
                        <Card>
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <CardTitle className="text-lg">
                                        Search & Filters
                                    </CardTitle>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                            setShowFilters(!showFilters)
                                        }
                                    >
                                        <Filter className="h-4 w-4 mr-2" />
                                        {showFilters ? 'Hide' : 'Show'} Filters
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {/* Search */}
                                    <div className="flex space-x-2">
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
                                                className="w-full"
                                            />
                                        </div>
                                        <Button onClick={applyFilters}>
                                            <Search className="h-4 w-4 mr-2" />
                                            Search
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={clearFilters}
                                        >
                                            Clear
                                        </Button>
                                    </div>

                                    {/* Advanced Filters */}
                                    {showFilters && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                            <div>
                                                <Label htmlFor="action">
                                                    Action
                                                </Label>
                                                <Select
                                                    value={selectedAction}
                                                    onValueChange={
                                                        setSelectedAction
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select action" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="">
                                                            All Actions
                                                        </SelectItem>
                                                        {Object.entries(
                                                            filters.actions,
                                                        ).map(
                                                            ([
                                                                value,
                                                                label,
                                                            ]) => (
                                                                <SelectItem
                                                                    key={value}
                                                                    value={
                                                                        value
                                                                    }
                                                                >
                                                                    {label}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div>
                                                <Label htmlFor="subject_type">
                                                    Module
                                                </Label>
                                                <Select
                                                    value={selectedSubjectType}
                                                    onValueChange={
                                                        setSelectedSubjectType
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select module" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="">
                                                            All Modules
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

                                            <div>
                                                <Label htmlFor="user">
                                                    User
                                                </Label>
                                                <Select
                                                    value={selectedUser}
                                                    onValueChange={
                                                        setSelectedUser
                                                    }
                                                >
                                                    <SelectTrigger>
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
                                                                    {user.label}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Date Range</Label>
                                                <div className="flex space-x-2">
                                                    <Input
                                                        type="date"
                                                        placeholder="Start date"
                                                        value={startDate}
                                                        onChange={(e) =>
                                                            setStartDate(
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                    <Input
                                                        type="date"
                                                        placeholder="End date"
                                                        value={endDate}
                                                        onChange={(e) =>
                                                            setEndDate(
                                                                e.target.value,
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Logs Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Activity className="h-5 w-5 mr-2" />
                                Activity Logs ({logs.total} total)
                            </CardTitle>
                            <CardDescription>
                                Recent system activities filtered by your role
                                permissions
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date & Time</TableHead>
                                            <TableHead>User</TableHead>
                                            <TableHead>Action</TableHead>
                                            <TableHead>Module</TableHead>
                                            <TableHead>Description</TableHead>
                                            <TableHead>Critical</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {logs.data.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={6}
                                                    className="text-center py-8"
                                                >
                                                    <div className="text-gray-500">
                                                        <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                                                        <p>
                                                            No activity logs
                                                            found
                                                        </p>
                                                        <p className="text-sm">
                                                            Try adjusting your
                                                            filters
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            logs.data.map((log) => (
                                                <TableRow
                                                    key={log.id}
                                                    className={
                                                        log.is_critical
                                                            ? 'bg-red-50'
                                                            : ''
                                                    }
                                                >
                                                    <TableCell className="font-medium">
                                                        {new Date(
                                                            log.created_at,
                                                        ).toLocaleString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center">
                                                            <User className="h-4 w-4 mr-2 text-gray-400" />
                                                            {log.user.username}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            className={getBadgeColorClass(
                                                                log.action_badge_color,
                                                            )}
                                                        >
                                                            {
                                                                log.formatted_action
                                                            }
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        {log.subject_name ||
                                                            'N/A'}
                                                    </TableCell>
                                                    <TableCell className="max-w-md">
                                                        <p className="text-sm text-gray-600 truncate">
                                                            {log.description}
                                                        </p>
                                                    </TableCell>
                                                    <TableCell>
                                                        {log.is_critical && (
                                                            <Badge
                                                                variant="destructive"
                                                                className="text-xs"
                                                            >
                                                                Critical
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {logs.last_page > 1 && (
                                <div className="mt-6 flex justify-center">
                                    <div className="flex space-x-2">
                                        {logs.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-2 rounded-md text-sm ${
                                                    link.active
                                                        ? 'bg-blue-500 text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                } ${!link.url ? 'cursor-not-allowed opacity-50' : ''}`}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
};

export default ActivityLogsIndex;
