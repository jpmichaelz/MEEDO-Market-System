import {
    Activity,
    Calendar,
    Check,
    Clock,
    Copy,
    Cpu,
    Filter,
    Globe,
    History,
    Layers,
    Loader2,
    Shield,
    ShieldAlert,
    ShieldCheck,
    Trash2,
    User,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import type { LogEntry } from '../types';

interface LogInspectorSheetProps {
    log: LogEntry | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onFilterByUser?: (userId: number | string) => void;
    onFilterByAction?: (action: string) => void;
    canClearLogs?: boolean;
    onLogDeleted?: () => void;
}

export const LogInspectorSheet: React.FC<LogInspectorSheetProps> = ({
    log,
    open,
    onOpenChange,
    onFilterByUser,
    onFilterByAction,
    canClearLogs = false,
    onLogDeleted,
}) => {
    const [copied, setCopied] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    if (!log) return null;

    const logDate = new Date(log.created_at);
    const dateStr = logDate.toLocaleDateString('en-US', {
        timeZone: 'Asia/Manila',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
    const timeStr = logDate.toLocaleTimeString('en-US', {
        timeZone: 'Asia/Manila',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });

    const getInitials = (name?: string) => {
        if (!name) return 'SY';
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    // User Agent Parser Helper
    const parseUserAgent = (ua?: string | null) => {
        if (!ua) return { browser: 'System / Automated', os: 'Internal Process' };
        let browser = 'Web Client';
        let os = 'Unknown OS';

        if (ua.includes('Edg/')) browser = 'Microsoft Edge';
        else if (ua.includes('Chrome/')) browser = 'Google Chrome';
        else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Apple Safari';
        else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox';

        if (ua.includes('Windows')) os = 'Windows OS';
        else if (ua.includes('Macintosh') || ua.includes('Mac OS')) os = 'macOS';
        else if (ua.includes('Linux')) os = 'Linux';
        else if (ua.includes('Android')) os = 'Android';
        else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

        return { browser, os };
    };

    const uaInfo = parseUserAgent(log.user_agent);

    const handleCopyJson = () => {
        navigator.clipboard.writeText(JSON.stringify(log, null, 2));
        setCopied(true);
        toast.success('Log payload copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDeleteSingleLog = async () => {
        if (!confirm('Are you sure you want to permanently delete this audit log record?')) {
            return;
        }

        setIsDeleting(true);
        try {
            const token =
                document
                    .querySelector('meta[name="csrf-token"]')
                    ?.getAttribute('content') || '';

            const response = await fetch('/activity-logs/clear', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                    Accept: 'application/json',
                },
                body: JSON.stringify({ log_id: log.id }),
            });

            const data = await response.json();
            if (response.ok) {
                toast.success(data.message || 'Log entry deleted permanently');
                onOpenChange(false);
                if (onLogDeleted) onLogDeleted();
            } else {
                toast.error(data.error || data.message || 'Failed to delete log entry');
            }
        } catch {
            toast.error('A network error occurred while deleting the log entry');
        } finally {
            setIsDeleting(false);
        }
    };

    const isCritical =
        log.is_critical ||
        ['delete', 'destroy', 'purge', 'terminate', 'force_delete'].includes(
            log.action.toLowerCase(),
        );

    const isAuth =
        log.action.includes('login') ||
        log.action.includes('logout') ||
        log.action.includes('auth');

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-md md:max-w-lg p-0 flex flex-col bg-white dark:bg-[#111622] border-l border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <SheetHeader className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                    <div className="flex items-center justify-between gap-2 pr-6">
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 flex-shrink-0">
                                <Activity className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <SheetTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                    <span>Audit Log Record</span>
                                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                        #{log.id}
                                    </span>
                                </SheetTitle>
                                <SheetDescription className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                    Cryptographic audit trail & event metadata
                                </SheetDescription>
                            </div>
                        </div>
                    </div>
                </SheetHeader>

                {/* Content Body */}
                <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                    {/* Severity & Action Status Banner */}
                    <div
                        className={`p-3 rounded-xl border flex items-start gap-2.5 sm:gap-3 ${
                            isCritical
                                ? 'bg-rose-50/80 border-rose-200 dark:bg-rose-950/30 dark:border-rose-900/50 text-rose-900 dark:text-rose-200'
                                : isAuth
                                  ? 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200'
                                  : 'bg-blue-50/80 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900/50 text-blue-900 dark:text-blue-200'
                        }`}
                    >
                        <div className="mt-0.5 flex-shrink-0">
                            {isCritical ? (
                                <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 dark:text-rose-400 animate-pulse" />
                            ) : isAuth ? (
                                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1 flex-wrap">
                                <span className="text-xs font-bold uppercase tracking-wider">
                                    {log.formatted_action || log.action}
                                </span>
                                <Badge
                                    variant="outline"
                                    className={`text-[9px] sm:text-[10px] uppercase font-bold px-1.5 py-0.2 rounded-full border ${
                                        isCritical
                                            ? 'bg-rose-100/80 text-rose-700 border-rose-300 dark:bg-rose-900/60 dark:text-rose-300 dark:border-rose-700'
                                            : isAuth
                                              ? 'bg-emerald-100/80 text-emerald-700 border-emerald-300 dark:bg-emerald-900/60 dark:text-emerald-300 dark:border-emerald-700'
                                              : 'bg-blue-100/80 text-blue-700 border-blue-300 dark:bg-blue-900/60 dark:text-blue-300 dark:border-blue-700'
                                    }`}
                                >
                                    {isCritical ? 'Critical Event' : isAuth ? 'Authentication' : 'Operational'}
                                </Badge>
                            </div>
                            <p className="text-xs mt-1 leading-relaxed opacity-90 font-medium">
                                {log.description}
                            </p>
                        </div>
                    </div>

                    {/* Actor / User Information Card */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-4 shadow-2xs">
                        <div className="flex items-center justify-between mb-2 sm:mb-3">
                            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <User className="w-3.5 h-3.5" />
                                Performed By (Actor)
                            </div>
                            {log.user && onFilterByUser && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                        onFilterByUser(log.user?.user_id || log.user?.id || log.user_id || '');
                                        onOpenChange(false);
                                    }}
                                    className="h-6 text-[10px] sm:text-[11px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2 rounded-md"
                                >
                                    <Filter className="w-3 h-3 mr-1" />
                                    Filter by User
                                </Button>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 sm:h-10 sm:w-10 border border-white shadow-xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 flex-shrink-0">
                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-xs font-bold">
                                    {getInitials(log.user?.username)}
                                </AvatarFallback>
                            </Avatar>

                            <div className="flex flex-col flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                                        {log.user?.username || 'System Engine'}
                                    </span>
                                    {log.user?.role && (
                                        <Badge
                                            variant="secondary"
                                            className="text-[9px] font-semibold uppercase px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                        >
                                            {log.user.role}
                                        </Badge>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                                    <span>ID: #{log.user?.user_id || log.user?.id || log.user_id || 'SYSTEM'}</span>
                                    {log.user?.email && (
                                        <>
                                            <span>•</span>
                                            <span className="truncate">{log.user.email}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Target / Subject Model Card */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-4 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                            <Layers className="w-3.5 h-3.5" />
                            Target Entity / Subject
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            <div className="p-2 sm:p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800">
                                <span className="text-[9px] uppercase font-semibold text-slate-400 block mb-0.5">
                                    Module / Type
                                </span>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono truncate block">
                                    {log.subject_name || (log.subject_type ? log.subject_type.split('\\').pop() : 'System General')}
                                </span>
                            </div>

                            <div className="p-2 sm:p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800">
                                <span className="text-[9px] uppercase font-semibold text-slate-400 block mb-0.5">
                                    Entity Record ID
                                </span>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 font-mono truncate block">
                                    {log.subject_id ? `#${log.subject_id}` : 'N/A (Global)'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Timestamp & Timezone Card */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-4 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                            <Clock className="w-3.5 h-3.5" />
                            Timestamp & Clock
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                    Date:
                                </span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                    {dateStr}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                    Time (PST/PHT):
                                </span>
                                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                                    {timeStr}
                                </span>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/80">
                                <span className="text-slate-500 dark:text-slate-400 text-[11px]">ISO Raw:</span>
                                <span className="font-mono text-[10px] sm:text-[11px] text-slate-500 truncate max-w-[180px] sm:max-w-[220px]">
                                    {log.created_at}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Before-and-After Value Diff (Properties) */}
                    {log.properties && (log.properties.old || log.properties.new) && (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-4 shadow-2xs space-y-2.5">
                            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <History className="w-3.5 h-3.5 text-blue-500" />
                                State Changes & Attribute Diff
                            </div>
                            <div className="space-y-2 overflow-hidden">
                                {Object.keys({ ...(log.properties.new || {}), ...(log.properties.old || {}) }).map((key) => {
                                    const oldVal = log.properties?.old?.[key];
                                    const newVal = log.properties?.new?.[key];
                                    return (
                                        <div key={key} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 text-xs">
                                            <span className="font-mono font-semibold text-[11px] text-slate-700 dark:text-slate-300 block mb-1">
                                                {key}
                                            </span>
                                            <div className="grid grid-cols-2 gap-2 text-[10px] sm:text-[11px]">
                                                <div className="p-1.5 rounded bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 text-rose-800 dark:text-rose-300 font-mono truncate">
                                                    <span className="text-[9px] text-rose-500 block uppercase font-bold">Before</span>
                                                    {oldVal !== null && oldVal !== undefined ? String(oldVal) : 'null'}
                                                </div>
                                                <div className="p-1.5 rounded bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-mono truncate">
                                                    <span className="text-[9px] text-emerald-500 block uppercase font-bold">After</span>
                                                    {newVal !== null && newVal !== undefined ? String(newVal) : 'null'}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Client Device & User-Agent */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-3 sm:p-4 shadow-2xs">
                        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 sm:mb-3">
                            <Globe className="w-3.5 h-3.5" />
                            Client Environment
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs mb-2.5">
                            <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 min-w-0">
                                <Globe className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                                <div className="min-w-0">
                                    <span className="text-[9px] text-slate-400 block">Browser</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] truncate block">
                                        {uaInfo.browser}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 min-w-0">
                                <Cpu className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                                <div className="min-w-0">
                                    <span className="text-[9px] text-slate-400 block">Platform</span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] truncate block">
                                        {uaInfo.os}
                                    </span>
                                </div>
                            </div>

                            <div className="col-span-2 sm:col-span-1 flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 min-w-0">
                                <Shield className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                                <div className="min-w-0">
                                    <span className="text-[9px] text-slate-400 block">IP Address</span>
                                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-[11px] truncate block">
                                        {log.ip_address || '127.0.0.1'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {log.user_agent && (
                            <div className="p-2 rounded-lg bg-slate-950 text-slate-300 font-mono text-[9px] sm:text-[10px] leading-relaxed break-all border border-slate-800">
                                <span className="text-slate-500 select-none block mb-0.5">User-Agent:</span>
                                {log.user_agent}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="p-3 sm:p-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex items-center justify-between gap-1.5 flex-wrap">
                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCopyJson}
                            className="h-8 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-700"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                                    Copy JSON
                                </>
                            )}
                        </Button>

                        {canClearLogs && (
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={isDeleting}
                                onClick={handleDeleteSingleLog}
                                className="h-8 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/90 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer"
                            >
                                {isDeleting ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <Trash2 className="w-3.5 h-3.5 mr-1 text-rose-600" />
                                )}
                                Delete Log
                            </Button>
                        )}
                    </div>

                    <Button
                        variant="default"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        Close
                    </Button>
                </div>
            </SheetContent>
        </Sheet>
    );
};
