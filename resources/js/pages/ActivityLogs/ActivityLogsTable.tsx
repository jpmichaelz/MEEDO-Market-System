import { Link } from '@inertiajs/react';
import {
    Activity,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    CreditCard,
    Edit3,
    Eye,
    LogIn,
    LogOut,
    Plus,
    RotateCcw,
    Trash2,
    Wrench,
} from 'lucide-react';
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
        from: number | null;
        to: number | null;
        links: Array<{ url: string | null; label: string; active: boolean; page?: number }>;
    };
    hasActiveFilters: boolean;
    onResetFilters: () => void;
    onInspectLog: (log: LogEntry) => void;
    onPageChange?: (page: number) => void;
}

export const ActivityLogsTable: React.FC<ActivityLogsTableProps> = ({
    logs,
    hasActiveFilters,
    onResetFilters,
    onInspectLog,
    onPageChange,
}) => {
    const getInitials = (name?: string) => {
        if (!name) return 'SY';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const getActionBadgeStyles = (action: string, isCritical?: boolean) => {
        const act = action.toLowerCase();

        if (isCritical || act.includes('delete') || act.includes('purge') || act.includes('destroy') || act.includes('terminate')) {
            return {
                badge: 'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
                dot: 'bg-rose-500 animate-pulse',
                icon: Trash2,
            };
        }
        if (act.includes('create') || act.includes('store') || act.includes('register')) {
            return {
                badge: 'bg-indigo-50 text-indigo-700 border-indigo-200/90 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
                dot: 'bg-indigo-500',
                icon: Plus,
            };
        }
        if (act.includes('login') || act.includes('auth')) {
            return {
                badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
                dot: 'bg-emerald-500',
                icon: LogIn,
            };
        }
        if (act.includes('logout')) {
            return {
                badge: 'bg-slate-50 text-slate-700 border-slate-200/90 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700',
                dot: 'bg-slate-400',
                icon: LogOut,
            };
        }
        if (act.includes('payment') || act.includes('billing')) {
            return {
                badge: 'bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
                dot: 'bg-amber-500',
                icon: CreditCard,
            };
        }
        if (act.includes('maintenance') || act.includes('repair')) {
            return {
                badge: 'bg-orange-50 text-orange-700 border-orange-200/90 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60',
                dot: 'bg-orange-500',
                icon: Wrench,
            };
        }

        return {
            badge: 'bg-blue-50 text-blue-700 border-blue-200/90 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
            dot: 'bg-blue-500',
            icon: Edit3,
        };
    };

    const getRelativeTime = (dateString: string) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return date.toLocaleDateString('en-US', {
            timeZone: 'Asia/Manila',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <div className="p-1.5 sm:p-2.5">
            {/* Empty State */}
            {logs.data.length === 0 ? (
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 p-8 sm:p-12 text-center bg-white dark:bg-slate-900/40 shadow-2xs">
                    <div className="flex flex-col items-center justify-center gap-2 max-w-md mx-auto">
                        <div className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                            <Activity className="h-5 w-5" />
                        </div>
                        <h3 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                            No activity logs found
                        </h3>
                        <p className="text-[11px] sm:text-xs text-slate-500">
                            No audit records match your query or filter parameters.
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
                </div>
            ) : (
                <>
                    {/* Mobile Card List View (Visible on screens < md) */}
                    <div className="md:hidden space-y-2">
                        {logs.data.map((log) => {
                            const styles = getActionBadgeStyles(
                                log.action,
                                log.is_critical,
                            );
                            const ActionIcon = styles.icon;
                            const logDate = new Date(log.created_at);
                            const dateStr = logDate.toLocaleDateString('en-US', {
                                timeZone: 'Asia/Manila',
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                            });
                            const timeStr = logDate.toLocaleTimeString('en-US', {
                                timeZone: 'Asia/Manila',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                            });
                            const relTime = getRelativeTime(log.created_at);

                            return (
                                <div
                                    key={log.id}
                                    onClick={() => onInspectLog(log)}
                                    className="p-3 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-2xs active:bg-slate-50 dark:active:bg-slate-800/80 transition-all cursor-pointer flex flex-col gap-2"
                                >
                                    {/* Top Row: Action Badge + Time */}
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge
                                            variant="outline"
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 shadow-2xs ${styles.badge}`}
                                        >
                                            <span className={`w-1 h-1 rounded-full ${styles.dot}`} />
                                            <ActionIcon className="w-2.5 h-2.5" />
                                            {log.formatted_action || log.action}
                                        </Badge>

                                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                                            <span className="font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 rounded font-mono">
                                                {relTime}
                                            </span>
                                            <span>•</span>
                                            <span>{timeStr}</span>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug line-clamp-2">
                                        {log.description}
                                    </p>

                                    {/* Bottom Meta Row: Actor, Subject & Inspect Button */}
                                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800/80 gap-2">
                                        <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                            <Avatar className="h-5 w-5 border border-white dark:border-slate-800 shadow-xs flex-shrink-0">
                                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[8px] font-bold">
                                                    {getInitials(log.user?.username)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="font-bold text-[11px] text-slate-900 dark:text-slate-100 truncate">
                                                {log.user?.username || 'System Engine'}
                                            </span>
                                            {log.subject_name && (
                                                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 truncate max-w-[110px]">
                                                    {log.subject_name}
                                                </span>
                                            )}
                                        </div>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            aria-label={`Inspect activity log entry #${log.id}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onInspectLog(log);
                                            }}
                                            className="h-6 text-[10px] font-semibold text-blue-600 dark:text-blue-400 px-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/50 flex-shrink-0"
                                        >
                                            <Eye className="h-3 w-3 mr-1" />
                                            Inspect
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop Table View (Hidden on mobile < md) */}
                    <div className="hidden md:block rounded-xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900/50">
                        <Table>
                            <TableHeader className="bg-slate-100/90 dark:bg-[#111622] border-b border-slate-200/90 dark:border-slate-800">
                                <TableRow className="border-b border-slate-200/90 dark:border-slate-800 hover:bg-transparent">
                                    <TableHead className="h-9 px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Action & Status
                                    </TableHead>
                                    <TableHead className="h-9 px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Actor
                                    </TableHead>
                                    <TableHead className="h-9 px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Target / Subject
                                    </TableHead>
                                    <TableHead className="h-9 px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Description
                                    </TableHead>
                                    <TableHead className="h-9 px-3 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        Timestamp
                                    </TableHead>
                                    <TableHead className="h-9 px-3 py-1.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                        View
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {logs.data.map((log, index) => {
                                    const styles = getActionBadgeStyles(
                                        log.action,
                                        log.is_critical,
                                    );
                                    const ActionIcon = styles.icon;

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
                                    const relTime = getRelativeTime(log.created_at);
                                    const isEven = index % 2 === 1;

                                    return (
                                        <TableRow
                                            key={log.id}
                                            onClick={() => onInspectLog(log)}
                                            className={`transition-colors border-b border-slate-100 dark:border-slate-800/80 cursor-pointer group hover:bg-blue-50/70 dark:hover:bg-blue-950/30 ${
                                                isEven
                                                    ? 'bg-slate-50/50 dark:bg-slate-900/30'
                                                    : 'bg-white dark:bg-transparent'
                                            }`}
                                        >
                                            {/* Action Column */}
                                            <TableCell className="px-3 py-2.5 align-middle">
                                                <Badge
                                                    variant="outline"
                                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-all duration-200 shadow-2xs flex items-center gap-1.5 w-fit ${styles.badge}`}
                                                >
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${styles.dot}`}
                                                    />
                                                    <ActionIcon className="w-3 h-3" />
                                                    {log.formatted_action || log.action}
                                                </Badge>
                                            </TableCell>

                                            {/* User Column */}
                                            <TableCell className="px-3 py-2.5 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <Avatar className="h-6 w-6 border border-white shadow-xs ring-1 ring-slate-300 dark:ring-slate-700 dark:border-slate-900">
                                                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[9px] font-bold">
                                                            {getInitials(
                                                                log.user?.username,
                                                            )}
                                                        </AvatarFallback>
                                                    </Avatar>

                                                    <div className="flex flex-col leading-tight">
                                                        <span className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                            {log.user?.username ||
                                                                'System Engine'}
                                                        </span>
                                                        <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400">
                                                            #USR-
                                                            {log.user?.user_id || log.user?.id || log.user_id || 0}
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {/* Target / Subject Column */}
                                            <TableCell className="px-3 py-2.5 align-middle">
                                                {log.subject_name ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300/80 dark:border-slate-700 shadow-2xs">
                                                        <span>{log.subject_name}</span>
                                                        {log.subject_id && (
                                                            <span className="text-slate-500 dark:text-slate-400">
                                                                #{log.subject_id}
                                                            </span>
                                                        )}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium italic">
                                                        General
                                                    </span>
                                                )}
                                            </TableCell>

                                            {/* Description Column */}
                                            <TableCell className="px-3 py-2.5 align-middle">
                                                <span className="text-xs text-slate-800 dark:text-slate-200 leading-normal line-clamp-2 max-w-lg font-medium">
                                                    {log.description}
                                                </span>
                                            </TableCell>

                                            {/* Timestamp Column */}
                                            <TableCell className="px-3 py-2.5 align-middle">
                                                <div className="flex flex-col leading-tight min-w-[85px]">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-[11px] font-semibold text-slate-900 dark:text-slate-100">
                                                            {dateStr}
                                                        </span>
                                                        <span className="text-[9px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800 px-1 py-0.2 rounded">
                                                            {relTime}
                                                        </span>
                                                    </div>
                                                    <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                                                        {timeStr}
                                                    </span>
                                                </div>
                                            </TableCell>

                                            {/* Inspect Action */}
                                            <TableCell className="px-3 py-2.5 align-middle text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    aria-label={`Inspect activity log entry #${log.id}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onInspectLog(log);
                                                    }}
                                                    className="h-7 w-7 p-0 rounded-lg text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-100/70 dark:hover:bg-blue-950/50"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                </>
            )}

            {/* Pagination Controls */}
            {logs.total > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mt-2.5 text-xs text-slate-500 px-1">
                    <div className="text-slate-600 dark:text-slate-400 text-[11px] sm:text-xs text-center sm:text-left">
                        Showing{' '}
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                            {logs.from || 1}
                        </span>{' '}
                        to{' '}
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                            {logs.to || logs.data.length}
                        </span>{' '}
                        of{' '}
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                            {logs.total}
                        </span>{' '}
                        entries
                    </div>

                    {logs.last_page > 1 && (
                        <div className="flex items-center gap-1 flex-wrap justify-center">
                            {logs.links.map((link, index) => {
                                const isPrev =
                                    link.label.includes('Previous') ||
                                    link.label.includes('&laquo;');
                                const isNext =
                                    link.label.includes('Next') ||
                                    link.label.includes('&raquo;');

                                const pageNum = link.page !== undefined
                                    ? link.page
                                    : isPrev
                                      ? logs.current_page - 1
                                      : isNext
                                        ? logs.current_page + 1
                                        : parseInt(link.label, 10);

                                const isDisabled =
                                    (isPrev && logs.current_page <= 1) ||
                                    (isNext && logs.current_page >= logs.last_page) ||
                                    (!link.url && link.page === undefined);

                                const classNames = `inline-flex items-center justify-center h-7 px-2 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                                    link.active
                                        ? 'bg-blue-600 text-white shadow-xs font-bold'
                                        : isDisabled
                                          ? 'opacity-40 pointer-events-none border border-transparent'
                                          : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800'
                                }`;

                                if (onPageChange) {
                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            disabled={isDisabled}
                                            aria-label={isPrev ? 'Previous page' : isNext ? 'Next page' : `Page ${pageNum}`}
                                            onClick={() => !isNaN(pageNum) && onPageChange(pageNum)}
                                            className={classNames}
                                        >
                                            {isPrev ? (
                                                <ChevronLeft className="h-3 w-3" />
                                            ) : isNext ? (
                                                <ChevronRight className="h-3 w-3" />
                                            ) : (
                                                <span
                                                    dangerouslySetInnerHTML={{
                                                        __html: link.label,
                                                    }}
                                                />
                                            )}
                                        </button>
                                    );
                                }

                                return (
                                    <Link
                                        key={index}
                                        href={link.url || '#'}
                                        aria-label={isPrev ? 'Previous page' : isNext ? 'Next page' : `Page ${pageNum}`}
                                        preserveScroll
                                        preserveState
                                        className={classNames}
                                    >
                                        {isPrev ? (
                                            <ChevronLeft className="h-3 w-3" />
                                        ) : isNext ? (
                                            <ChevronRight className="h-3 w-3" />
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
