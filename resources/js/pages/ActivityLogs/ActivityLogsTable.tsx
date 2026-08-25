import { Link } from '@inertiajs/react';
import { Activity, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import React from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { LogEntry } from './types';

interface ActivityLogsTableProps {
    logs: {
        data: LogEntry[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    hasActiveFilters: boolean;
    onResetFilters: () => void;
}

export const ActivityLogsTable: React.FC<ActivityLogsTableProps> = ({
    logs,
    hasActiveFilters,
    onResetFilters,
}) => {
    const getInitials = (name?: string) => {
        if (!name) return 'SY';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const getActionBadgeStyles = (
        action: string,
        color: string,
        isCritical: boolean,
    ) => {
        if (isCritical) {
            return {
                badge: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
                dot: 'bg-rose-500 animate-pulse',
            };
        }

        switch (color) {
            case 'green':
            case 'emerald':
                return {
                    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
                    dot: 'bg-emerald-500',
                };
            case 'blue':
                return {
                    badge: 'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
                    dot: 'bg-blue-500',
                };
            case 'red':
                return {
                    badge: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
                    dot: 'bg-rose-500',
                };
            case 'amber':
                return {
                    badge: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
                    dot: 'bg-amber-500',
                };
            default:
                return {
                    badge: 'bg-slate-50 text-slate-700 border-slate-200/80 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
                    dot: 'bg-slate-400',
                };
        }
    };

    return (
        <div className="p-2.5 sm:p-3 md:p-3.5">
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-2xs">
                <Table>
                    <TableHeader className="bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-md">
                        <TableRow className="border-b border-slate-200/80 dark:border-slate-800">
                            <TableHead className="h-9 px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                                Action & Severity
                            </TableHead>
                            <TableHead className="h-9 px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                                User / Actor
                            </TableHead>
                            <TableHead className="h-9 px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                                Activity Description
                            </TableHead>
                            <TableHead className="h-9 px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                                Timestamp
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {logs.data.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={4}
                                    className="py-12 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                                            <Activity className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            No activity logs found
                                        </h3>
                                        <p className="text-xs text-slate-500 max-w-sm">
                                            No audit entries match your search
                                            criteria or filter configuration.
                                        </p>
                                        {hasActiveFilters && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={onResetFilters}
                                                className="mt-2 h-7.5 text-xs font-semibold rounded-lg cursor-pointer"
                                            >
                                                <RotateCcw className="h-3 w-3 mr-1.5" />
                                                Reset Filters
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            logs.data.map((log) => {
                                const styles = getActionBadgeStyles(
                                    log.action,
                                    log.action_badge_color,
                                    log.is_critical,
                                );

                                const logDate = new Date(log.created_at);
                                const dateStr = logDate.toLocaleDateString(
                                    'en-US',
                                    {
                                        timeZone: 'Asia/Manila',
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    },
                                );
                                const timeStr = logDate.toLocaleTimeString(
                                    'en-US',
                                    {
                                        timeZone: 'Asia/Manila',
                                        hour: 'numeric',
                                        minute: '2-digit',
                                        hour12: true,
                                    },
                                );

                                return (
                                    <TableRow
                                        key={log.id}
                                        className="hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-colors border-b border-slate-100 dark:border-slate-800/80"
                                    >
                                        {/* Action Column */}
                                        <TableCell className="px-3 py-2.5 align-middle">
                                            <div className="flex items-center gap-1.5">
                                                <Badge
                                                    variant="outline"
                                                    className={`px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border capitalize transition-all duration-200 shadow-2xs ${styles.badge}`}
                                                >
                                                    <span className="flex items-center gap-1.5">
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}
                                                        />
                                                        {log.formatted_action}
                                                    </span>
                                                </Badge>
                                            </div>
                                        </TableCell>

                                        {/* User Column */}
                                        <TableCell className="px-3 py-2.5 align-middle">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-7 w-7 border border-white shadow-xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900">
                                                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[10px] font-semibold">
                                                        {getInitials(
                                                            log.user?.username,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>

                                                <div className="flex flex-col leading-tight">
                                                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                                                        {log.user?.username ||
                                                            'System'}
                                                    </span>
                                                    <span className="text-[10px] font-mono text-slate-400">
                                                        #USR-
                                                        {log.user?.id || 0}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        {/* Description Column */}
                                        <TableCell className="px-3 py-2.5 align-middle">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                {log.subject_name && (
                                                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                                        {log.subject_name}
                                                        {log.subject_id
                                                            ? ` #${log.subject_id}`
                                                            : ''}
                                                    </span>
                                                )}
                                                <span className="text-xs text-slate-800 dark:text-slate-200 leading-normal">
                                                    {log.description}
                                                </span>
                                            </div>
                                        </TableCell>

                                        {/* Timestamp Column */}
                                        <TableCell className="px-3 py-2.5 align-middle">
                                            <div className="flex flex-col leading-tight min-w-[70px]">
                                                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                                    {dateStr}
                                                </span>
                                                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                                                    {timeStr}
                                                </span>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            {logs.total > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-3 pt-2 text-xs text-slate-500">
                    <div className="text-slate-600 dark:text-slate-400 text-xs">
                        Showing{' '}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {logs.from || 1}
                        </span>{' '}
                        to{' '}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {logs.to || logs.data.length}
                        </span>{' '}
                        of{' '}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {logs.total}
                        </span>{' '}
                        entries
                    </div>

                    {logs.last_page > 1 && (
                        <div className="flex items-center gap-1">
                            {logs.links.map((link, index) => {
                                const isPrev =
                                    link.label.includes('Previous') ||
                                    link.label.includes('&laquo;');
                                const isNext =
                                    link.label.includes('Next') ||
                                    link.label.includes('&raquo;');

                                return (
                                    <Link
                                        key={index}
                                        href={link.url || '#'}
                                        preserveScroll
                                        preserveState
                                        className={`inline-flex items-center justify-center h-7.5 px-2.5 rounded-lg text-xs font-semibold transition-all ${
                                            link.active
                                                ? 'bg-blue-600 text-white shadow-xs'
                                                : link.url
                                                  ? 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800'
                                                  : 'opacity-40 pointer-events-none border border-transparent'
                                        }`}
                                    >
                                        {isPrev ? (
                                            <ChevronLeft className="h-3.5 w-3.5" />
                                        ) : isNext ? (
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        ) : (
                                            <span
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
