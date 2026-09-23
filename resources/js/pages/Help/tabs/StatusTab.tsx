import { CheckCircle2, Lightbulb, Tag } from 'lucide-react';
import React from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { HelpStatus } from '../types';

function groupStatuses(statuses: HelpStatus[]) {
    return statuses.reduce<Record<string, HelpStatus[]>>((acc, status) => {
        (acc[status.group] ??= []).push(status);
        return acc;
    }, {});
}

interface StatusTabProps {
    statuses: HelpStatus[];
    reminders: string[];
}

export const StatusTab: React.FC<StatusTabProps> = ({ statuses, reminders }) => {
    const statusGroups = groupStatuses(statuses);

    return (
        <div className="space-y-4">
            {/* Reminders & Guidelines Section */}
            {reminders.length > 0 && (
                <Card className="border-amber-200/80 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 shadow-xs rounded-xl overflow-hidden">
                    <CardHeader className="p-3.5 sm:p-4 border-b border-amber-200/60 dark:border-amber-900/30 bg-amber-100/50 dark:bg-amber-900/20">
                        <CardTitle className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wide">
                            <Lightbulb className="size-4 text-amber-600 dark:text-amber-400" />
                            <span>Important Policy & Operational Reminders</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3.5 sm:p-4 space-y-2.5">
                        <div className="grid gap-2.5 sm:grid-cols-2">
                            {reminders.map((reminder, idx) => (
                                <div
                                    key={idx}
                                    className="flex items-start gap-2.5 rounded-lg border border-amber-200/50 dark:border-amber-900/30 bg-white/70 dark:bg-amber-950/30 p-2.5 text-xs text-amber-950 dark:text-amber-200/90 leading-relaxed shadow-2xs"
                                >
                                    <CheckCircle2 className="size-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                                    <span>{reminder}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Status Definitions Dictionary */}
            <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden bg-white dark:bg-[#161B26]">
                <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 p-2.5 sm:p-3.5 md:p-4">
                    <CardTitle className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                        <div className="flex size-5.5 sm:size-7 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
                            <Tag className="size-3.5 sm:size-4" />
                        </div>
                        <span className="truncate">Status & Badge Definitions</span>
                    </CardTitle>
                    <CardDescription className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        Reference guide for all badge statuses found throughout tables and details dialogs.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-2.5 sm:p-3.5 md:p-5 space-y-4 sm:space-y-5">
                    {Object.entries(statusGroups).map(([group, groupStatuses]) => (
                        <div key={group} className="space-y-2">
                            <h4 className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                                <span>{group}</span>
                            </h4>
                            <div className="grid gap-2 sm:gap-2.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                                {groupStatuses.map((s) => (
                                    <div
                                        key={s.label}
                                        className="rounded-xl border border-blue-200/90 sm:border-slate-200/90 dark:border-blue-900/50 dark:sm:border-zinc-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 sm:p-3 shadow-2xs hover:border-blue-400 dark:hover:border-blue-600 transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-1 mb-0.5 sm:mb-1">
                                            <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                                                {s.label}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                            {s.meaning}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
};
