import {
    Activity,
    Calendar,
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
import type { LogEntry } from '../types';

interface ActivityTimelineViewProps {
    logs: LogEntry[];
    onInspectLog: (log: LogEntry) => void;
    hasActiveFilters: boolean;
    onResetFilters: () => void;
}

export const ActivityTimelineView: React.FC<ActivityTimelineViewProps> = ({
    logs,
    onInspectLog,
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

    const getActionConfig = (action: string, isCritical?: boolean) => {
        const act = action.toLowerCase();
        if (isCritical || act.includes('delete') || act.includes('purge') || act.includes('destroy') || act.includes('terminate')) {
            return {
                icon: Trash2,
                color: 'text-rose-600 dark:text-rose-400',
                badge: 'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
                dot: 'bg-rose-500',
                ring: 'ring-rose-200 dark:ring-rose-950',
                connector: 'group-hover:bg-rose-400 dark:group-hover:bg-rose-600',
            };
        }
        if (act.includes('create') || act.includes('store') || act.includes('register')) {
            return {
                icon: Plus,
                color: 'text-indigo-600 dark:text-indigo-400',
                badge: 'bg-indigo-50 text-indigo-700 border-indigo-200/90 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800',
                dot: 'bg-indigo-500',
                ring: 'ring-indigo-200 dark:ring-indigo-950',
                connector: 'group-hover:bg-indigo-400 dark:group-hover:bg-indigo-600',
            };
        }
        if (act.includes('login') || act.includes('auth')) {
            return {
                icon: LogIn,
                color: 'text-emerald-600 dark:text-emerald-400',
                badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
                dot: 'bg-emerald-500',
                ring: 'ring-emerald-200 dark:ring-emerald-950',
                connector: 'group-hover:bg-emerald-400 dark:group-hover:bg-emerald-600',
            };
        }
        if (act.includes('logout')) {
            return {
                icon: LogOut,
                color: 'text-slate-600 dark:text-slate-400',
                badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
                dot: 'bg-slate-400',
                ring: 'ring-slate-200 dark:ring-slate-800',
                connector: 'group-hover:bg-slate-400 dark:group-hover:bg-slate-600',
            };
        }
        if (act.includes('payment') || act.includes('billing')) {
            return {
                icon: CreditCard,
                color: 'text-amber-600 dark:text-amber-400',
                badge: 'bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
                dot: 'bg-amber-500',
                ring: 'ring-amber-200 dark:ring-amber-950',
                connector: 'group-hover:bg-amber-400 dark:group-hover:bg-amber-600',
            };
        }
        if (act.includes('maintenance') || act.includes('repair')) {
            return {
                icon: Wrench,
                color: 'text-orange-600 dark:text-orange-400',
                badge: 'bg-orange-50 text-orange-700 border-orange-200/90 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
                dot: 'bg-orange-500',
                ring: 'ring-orange-200 dark:ring-orange-950',
                connector: 'group-hover:bg-orange-400 dark:group-hover:bg-orange-600',
            };
        }
        return {
            icon: Edit3,
            color: 'text-blue-600 dark:text-blue-400',
            badge: 'bg-blue-50 text-blue-700 border-blue-200/90 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
            dot: 'bg-blue-500',
            ring: 'ring-blue-200 dark:ring-blue-950',
            connector: 'group-hover:bg-blue-400 dark:group-hover:bg-blue-600',
        };
    };

    if (logs.length === 0) {
        return (
            <div className="py-12 text-center">
                <div className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 inline-block mb-2">
                    <Activity className="h-5 w-5" />
                </div>
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    No activity logs in timeline
                </h3>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-0.5">
                    No events match your current filter parameters.
                </p>
                {hasActiveFilters && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onResetFilters}
                        className="mt-2.5 h-7 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                        <RotateCcw className="h-3 w-3 mr-1.5" />
                        Reset Filters
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="p-2 sm:p-4">
            <div className="relative space-y-2 sm:space-y-2.5">
                {/* Continuous Vertical Rail Line: aligned at left-2.5 sm:left-3.5 */}
                <div className="absolute left-2.5 sm:left-3.5 top-3.5 bottom-3.5 w-0.5 bg-slate-200 dark:bg-slate-800/90" />

                {logs.map((log) => {
                    const cfg = getActionConfig(log.action, log.is_critical);
                    const ActionIcon = cfg.icon;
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

                    return (
                        <div
                            key={log.id}
                            className="relative flex items-start group"
                        >
                            {/* Circle Milestone Node */}
                            <div className="absolute left-2.5 sm:left-3.5 top-[14px] sm:top-[15px] -translate-x-1/2 -translate-y-1/2 z-10">
                                <div
                                    className={`w-3 sm:w-3.5 h-3 sm:h-3.5 rounded-full border-2 border-white dark:border-[#161B26] ${cfg.dot} ring-2 ${cfg.ring} transition-transform duration-200 group-hover:scale-125 shadow-2xs`}
                                />
                            </div>

                            {/* Horizontal Connector Line */}
                            <div
                                className={`absolute left-2.5 sm:left-3.5 top-[14px] sm:top-[15px] w-3.5 sm:w-5 h-px bg-slate-200 dark:bg-slate-800 transition-colors duration-200 ${cfg.connector}`}
                            />

                            {/* Compact Timeline Card */}
                            <div
                                onClick={() => onInspectLog(log)}
                                className="ml-6 sm:ml-8 flex-1 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 p-2.5 sm:p-3 shadow-2xs hover:shadow-sm hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer min-w-0"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-1.5 mb-1.5">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <Badge
                                            variant="outline"
                                            className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.2 rounded-md border flex items-center gap-1 ${cfg.badge}`}
                                        >
                                            <ActionIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                            {log.formatted_action || log.action}
                                        </Badge>

                                        {log.subject_name && (
                                            <span className="px-1.5 py-0.2 rounded text-[9px] sm:text-[10px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 truncate max-w-[120px]">
                                                {log.subject_name}
                                                {log.subject_id
                                                    ? ` #${log.subject_id}`
                                                    : ''}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400" />
                                            {dateStr}
                                        </span>
                                        <span>•</span>
                                        <span className="flex items-center gap-1 font-mono">
                                            <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400" />
                                            {timeStr}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-[11px] sm:text-xs font-medium text-slate-800 dark:text-slate-200 leading-normal mb-1.5 sm:mb-2">
                                    {log.description}
                                </p>

                                <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <Avatar className="h-5 w-5 border border-white dark:border-slate-800 shadow-xs flex-shrink-0">
                                            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-blue-600 text-white text-[8px] font-bold">
                                                {getInitials(
                                                    log.user?.username,
                                                )}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate">
                                            {log.user?.username ||
                                                'System Engine'}
                                        </span>
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onInspectLog(log);
                                        }}
                                        className="h-5.5 text-[10px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 px-2 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/40"
                                    >
                                        <Eye className="w-3 h-3 mr-1" />
                                        Inspect
                                    </Button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
