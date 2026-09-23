import { Link } from '@inertiajs/react';
import { ArrowRight, Compass, ExternalLink } from 'lucide-react';
import React from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { HelpLink } from '../types';

interface QuickActionsTabProps {
    quickLinks: HelpLink[];
    roleLabel: string;
}

export const QuickActionsTab: React.FC<QuickActionsTabProps> = ({
    quickLinks,
    roleLabel,
}) => {
    return (
        <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden bg-white dark:bg-[#161B26]">
            <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 p-2.5 sm:p-3.5 md:p-4">
                <CardTitle className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                    <div className="flex size-5.5 sm:size-7 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
                        <Compass className="size-3.5 sm:size-4" />
                    </div>
                    <span className="truncate">Direct Navigation & Shortcuts</span>
                </CardTitle>
                <CardDescription className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Jump directly to key pages and tools for {roleLabel}.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-2.5 sm:p-3.5 md:p-5">
                <div className="grid gap-2.5 sm:gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    {quickLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="group relative flex flex-col justify-between p-3 sm:p-4 rounded-xl border border-blue-200/90 sm:border-slate-200/90 dark:border-blue-900/50 dark:sm:border-zinc-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 shadow-2xs hover:shadow-xs transition-all duration-200"
                        >
                            <div className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {link.label}
                                    </span>
                                    <ExternalLink className="size-3.5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                                </div>
                                {link.description && (
                                    <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                        {link.description}
                                    </p>
                                )}
                            </div>

                            <div className="mt-2.5 sm:mt-3 flex items-center text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                <span>Go to module</span>
                                <ArrowRight className="size-3 ml-1 transition-transform group-hover:translate-x-1" />
                            </div>
                        </Link>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
