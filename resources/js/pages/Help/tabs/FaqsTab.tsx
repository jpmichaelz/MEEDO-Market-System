import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { HelpFaq } from '../types';

function FaqItem({ faq }: { faq: HelpFaq }) {
    const [open, setOpen] = useState(false);

    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <div className="rounded-xl border border-blue-200/90 sm:border-slate-200/90 dark:border-blue-900/50 dark:sm:border-zinc-800 bg-slate-50/70 dark:bg-slate-900/50 shadow-2xs transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-600 overflow-hidden">
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 px-3.5 sm:px-4 py-3 text-left group cursor-pointer">
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {faq.question}
                    </span>
                    <ChevronDown
                        className={cn(
                            'size-4 shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-200',
                            open &&
                                'rotate-180 text-blue-600 dark:text-blue-400',
                        )}
                    />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="border-t border-blue-100 dark:border-blue-900/40 bg-white/70 dark:bg-slate-950/50 px-3.5 sm:px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {faq.answer}
                    </div>
                </CollapsibleContent>
            </div>
        </Collapsible>
    );
}

interface FaqsTabProps {
    faqs: HelpFaq[];
}

export const FaqsTab: React.FC<FaqsTabProps> = ({ faqs }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredFaqs = useMemo(() => {
        if (!searchQuery.trim()) return faqs;
        const q = searchQuery.toLowerCase();
        return faqs.filter(
            (faq) =>
                faq.question.toLowerCase().includes(q) ||
                faq.answer.toLowerCase().includes(q),
        );
    }, [faqs, searchQuery]);

    return (
        <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden bg-white dark:bg-[#161B26]">
            <CardHeader className="bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 p-2.5 sm:p-3.5 md:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                            <div className="flex size-5.5 sm:size-7 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
                                <HelpCircle className="size-3.5 sm:size-4" />
                            </div>
                            <span className="truncate">Frequently Asked Questions</span>
                        </CardTitle>
                        <CardDescription className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            Answers to common questions and troubleshooting instructions.
                        </CardDescription>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search questions or answers..."
                            className="pl-8 sm:pl-8.5 h-7.5 sm:h-8.5 text-xs bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 w-full"
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-2.5 sm:p-3.5 md:p-5 space-y-2 sm:space-y-2.5">
                {filteredFaqs.length === 0 ? (
                    <div className="py-8 sm:py-12 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        No FAQs found matching &ldquo;{searchQuery}&rdquo;. Try another search term.
                    </div>
                ) : (
                    filteredFaqs.map((faq) => (
                        <FaqItem key={faq.question} faq={faq} />
                    ))
                )}
            </CardContent>
        </Card>
    );
};
