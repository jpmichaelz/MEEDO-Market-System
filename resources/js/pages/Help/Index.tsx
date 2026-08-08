import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    CircleHelp,
    HelpCircle,
    Lightbulb,
    ListOrdered,
    Search,
    Sparkles,
    Tag,
} from 'lucide-react';
import { useMemo, useState } from 'react';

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
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

type HelpStep = { title: string; body: string };
type HelpStatus = { label: string; meaning: string; group: string };
type HelpFaq = { question: string; answer: string };
type HelpLink = { label: string; href: string; description: string };

type HelpContent = {
    role: string;
    role_label: string;
    title: string;
    subtitle: string;
    overview: string;
    steps: HelpStep[];
    reminders: string[];
    statuses: HelpStatus[];
    faqs: HelpFaq[];
    quick_links: HelpLink[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Help & Support', href: '/help' },
];

function groupStatuses(statuses: HelpStatus[]) {
    return statuses.reduce<Record<string, HelpStatus[]>>((acc, status) => {
        (acc[status.group] ??= []).push(status);
        return acc;
    }, {});
}

function FaqItem({ faq }: { faq: HelpFaq }) {
    const [open, setOpen] = useState(false);

    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-xs transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-700/60 overflow-hidden">
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left group cursor-pointer">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {faq.question}
                    </span>
                    <ChevronDown
                        className={cn(
                            'size-3.5 shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-200',
                            open &&
                                'rotate-180 text-blue-600 dark:text-blue-400',
                        )}
                    />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 px-3 py-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {faq.answer}
                    </div>
                </CollapsibleContent>
            </div>
        </Collapsible>
    );
}

function HelpIndex({ help }: { help: HelpContent }) {
    const [searchQuery, setSearchQuery] = useState('');
    const statusGroups = groupStatuses(help.statuses);

    const filteredFaqs = useMemo(() => {
        if (!searchQuery.trim()) return help.faqs;
        const q = searchQuery.toLowerCase();
        return help.faqs.filter(
            (faq) =>
                faq.question.toLowerCase().includes(q) ||
                faq.answer.toLowerCase().includes(q),
        );
    }, [help.faqs, searchQuery]);

    return (
        <>
            <Head title="Help & Support" />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100 dark:bg-gray-900 transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px] space-y-3">
                    {/* Hero Header Card */}
                    <div className="relative overflow-hidden rounded-xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 p-4 sm:p-5 text-white shadow-md">
                        <div className="absolute -top-12 -right-12 size-48 rounded-full bg-blue-500/10 blur-3xl" />
                        <div className="absolute -bottom-12 -left-12 size-48 rounded-full bg-indigo-500/10 blur-3xl" />

                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-2 max-w-2xl">
                                <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-200 backdrop-blur-md">
                                    <Sparkles className="size-3 text-blue-300" />
                                    <span>MEEDO System Guide</span>
                                    <span className="opacity-40">•</span>
                                    <span className="text-white font-bold">
                                        {help.role_label}
                                    </span>
                                </div>

                                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                                    {help.title}
                                </h1>

                                <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-medium">
                                    {help.subtitle}
                                </p>

                                <div className="pt-1">
                                    <div className="rounded-lg border border-white/10 bg-white/10 p-2.5 sm:p-3 backdrop-blur-md text-xs text-blue-50 leading-relaxed">
                                        <span className="font-semibold text-blue-200 uppercase text-[9px] tracking-wider block mb-0.5">
                                            Summary Workflow
                                        </span>
                                        {help.overview}
                                    </div>
                                </div>
                            </div>

                            <div className="hidden md:flex shrink-0 items-center justify-center p-2">
                                <div className="flex size-16 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-blue-200 shadow-inner backdrop-blur-xl">
                                    <CircleHelp className="size-8 text-blue-300" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Layout */}
                    <div className="grid gap-3 lg:grid-cols-3">
                        {/* Left Column: Workflow Steps & FAQs */}
                        <div className="space-y-3 lg:col-span-2">
                            {/* Step-by-Step Guide */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-3">
                                    <CardTitle className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                                        <div className="flex size-6 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                                            <ListOrdered className="size-3.5" />
                                        </div>
                                        <span>Step-by-Step Process</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Simple steps for your role in the MEEDO
                                        Market System.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-3 space-y-2.5">
                                    {help.steps.map((step, index) => (
                                        <div
                                            key={step.title}
                                            className="group relative flex gap-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-2.5 transition-all duration-200 hover:border-blue-200 dark:hover:border-blue-800 hover:bg-blue-50/30 dark:hover:bg-blue-950/20"
                                        >
                                            <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-[11px] font-bold text-white shadow-xs">
                                                {index + 1}
                                            </div>
                                            <div className="space-y-0.5 min-w-0 flex-1">
                                                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                    {step.title.replace(
                                                        /^\d+\.\s*/,
                                                        '',
                                                    )}
                                                </h3>
                                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                                    {step.body}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* FAQs Section with Search */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div>
                                            <CardTitle className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                                                <div className="flex size-6 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                                                    <HelpCircle className="size-3.5" />
                                                </div>
                                                <span>
                                                    Frequently Asked Questions
                                                </span>
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Answers to common system
                                                questions.
                                            </CardDescription>
                                        </div>

                                        <div className="relative w-full sm:w-60">
                                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                                            <Input
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Search FAQs..."
                                                className="pl-8 h-7.5 text-xs bg-white dark:bg-slate-900"
                                            />
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-3 space-y-2">
                                    {filteredFaqs.length === 0 ? (
                                        <div className="py-6 text-center text-xs text-slate-500">
                                            No FAQs found matching &ldquo;
                                            {searchQuery}&rdquo;.
                                        </div>
                                    ) : (
                                        filteredFaqs.map((faq) => (
                                            <FaqItem
                                                key={faq.question}
                                                faq={faq}
                                            />
                                        ))
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column: Status Meanings & Reminders */}
                        <div className="space-y-3">
                            {/* Reminders & Guidelines */}
                            <Card className="border-amber-200/80 dark:border-amber-900/40 bg-amber-50/40 dark:bg-amber-950/20 shadow-xs rounded-xl overflow-hidden">
                                <CardHeader className="p-3 border-b border-amber-200/60 dark:border-amber-900/30 bg-amber-100/50 dark:bg-amber-900/20">
                                    <CardTitle className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wide">
                                        <Lightbulb className="size-3.5 text-amber-600 dark:text-amber-400" />
                                        <span>Important Reminders</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-3 space-y-2">
                                    {help.reminders.map((reminder, idx) => (
                                        <div
                                            key={idx}
                                            className="flex gap-2 text-xs text-amber-900/90 dark:text-amber-200/90 leading-relaxed"
                                        >
                                            <CheckCircle2 className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                                            <span>{reminder}</span>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Status Meanings */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-3">
                                    <CardTitle className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                                        <Tag className="size-3.5 text-blue-600 dark:text-blue-400" />
                                        <span>Status Definitions</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-3 space-y-3">
                                    {Object.entries(statusGroups).map(
                                        ([group, statuses]) => (
                                            <div
                                                key={group}
                                                className="space-y-1.5"
                                            >
                                                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                                    {group}
                                                </h4>
                                                <div className="space-y-1.5">
                                                    {statuses.map((s) => (
                                                        <div
                                                            key={s.label}
                                                            className="rounded-md border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-2 text-xs"
                                                        >
                                                            <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                                                                {s.label}
                                                            </span>
                                                            <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block mt-0.5">
                                                                {s.meaning}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </CardContent>
                            </Card>

                            {/* Quick Links */}
                            {help.quick_links && help.quick_links.length > 0 && (
                                <Card className="border-slate-200/80 dark:border-slate-800 shadow-xs rounded-xl overflow-hidden">
                                    <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-3">
                                        <CardTitle className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                                            Quick Actions
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-2 space-y-1">
                                        {help.quick_links.map((link) => (
                                            <Link
                                                key={link.href}
                                                href={link.href}
                                                className="flex items-center justify-between p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs font-medium text-slate-700 dark:text-slate-300 group"
                                            >
                                                <span>{link.label}</span>
                                                <ArrowRight className="size-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                                            </Link>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

HelpIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default HelpIndex;
