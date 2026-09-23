import { ListOrdered } from 'lucide-react';
import React from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { HelpStep } from '../types';

interface StepsTabProps {
    steps: HelpStep[];
    roleLabel: string;
}

export const StepsTab: React.FC<StepsTabProps> = ({ steps, roleLabel }) => {
    return (
        <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden bg-white dark:bg-[#161B26]">
            <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 p-2.5 sm:p-3.5 md:p-4">
                <CardTitle className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                    <div className="flex size-5.5 sm:size-7 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
                        <ListOrdered className="size-3.5 sm:size-4" />
                    </div>
                    <span className="truncate">Step-by-Step Workflow Guide</span>
                </CardTitle>
                <CardDescription className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Recommended operational steps and processes for {roleLabel} in the MEEDO Market System.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-2.5 sm:p-3.5 md:p-5 space-y-2.5 sm:space-y-3">
                <div className="grid gap-2.5 sm:gap-3 grid-cols-1">
                    {steps.map((step, index) => (
                        <div
                            key={step.title}
                            className="group relative flex items-start gap-2.5 sm:gap-3 rounded-xl border border-blue-200/90 sm:border-slate-200/90 dark:border-blue-900/50 dark:sm:border-zinc-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 sm:p-3.5 transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 shadow-2xs hover:shadow-xs"
                        >
                            <div className="flex size-6 sm:size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-[11px] sm:text-xs font-bold text-white shadow-xs">
                                {index + 1}
                            </div>
                            <div className="space-y-0.5 sm:space-y-1 min-w-0 flex-1">
                                <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                                    {step.title.replace(/^\d+\.\s*/, '')}
                                </h3>
                                <p className="text-[11px] sm:text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                    {step.body}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
