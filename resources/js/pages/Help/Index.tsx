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
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm transition-all duration-200 hover:border-blue-300 dark:hover:border-blue-700/60 overflow-hidden">
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left group cursor-pointer">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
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
                    <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 px-4 py-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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

            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-6">
                    {/* Hero Header Card */}
                    <div className="relative overflow-hidden rounded-2xl border border-blue-100 dark:border-blue-900/30 bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
                        <div className="absolute -top-12 -right-12 size-56 rounded-full bg-blue-500/10 blur-3xl" />
                        <div className="absolute -bottom-12 -left-12 size-56 rounded-full bg-indigo-500/10 blur-3xl" />

                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-3 max-w-2xl">
                                <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-md">
                                    <Sparkles className="size-3.5 text-blue-300" />
                                    <span>MEEDO System Guide</span>
                                    <span className="opacity-40">•</span>
                                    <span className="text-white font-bold">
                                        {help.role_label}
                                    </span>
                                </div>

                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                                    {help.title}
                                </h1>

                                <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed font-medium">
                                    {help.subtitle}
                                </p>

                                <div className="pt-2">
                                    <div className="rounded-xl border border-white/10 bg-white/10 p-3 sm:p-4 backdrop-blur-md text-xs sm:text-sm text-blue-50 leading-relaxed">
                                        <span className="font-semibold text-blue-200 uppercase text-[10px] tracking-wider block mb-1">
                                            Summary Workflow
                                        </span>
                                        {help.overview}
                                    </div>
                                </div>
                            </div>

                            <div className="hidden md:flex shrink-0 items-center justify-center p-4">
                                <div className="flex size-20 items-center justify-center rounded-2xl bg-white/10 border border-white/15 text-blue-200 shadow-inner backdrop-blur-xl">
                                    <CircleHelp className="size-10 text-blue-300" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Layout */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Left Column: Workflow Steps & FAQs */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Step-by-Step Guide */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-4">
                                    <CardTitle className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                                        <div className="flex size-7 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                                            <ListOrdered className="size-4" />
                                        </div>
                                        <span>Step-by-Step Process</span>
                                    </CardTitle>
                                    <CardDescription className="text-xs sm:text-sm">
                                        Simple steps for your role in the MEEDO
                                        Market System.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6 space-y-3.5">
                                    {help.steps.map((step, index) => (
                                        <div
                                            key={step.title}
                                            className="group relative flex gap-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-4 transition-all duration-200 hover:border-blue-200 dark:hover:border-blue-800 hover:bg-blue-50/30 dark:hover:bg-blue-950/20"
                                        >
                                            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-sm">
                                                {index + 1}
                                            </div>
                                            <div className="space-y-1 min-w-0 flex-1">
                                                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                    {step.title.replace(
                                                        /^\d+\.\s*/,
                                                        '',
                                                    )}
                                                </h3>
                                                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                                    {step.body}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* FAQs Section with Search */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <CardTitle className="flex items-center gap-2.5 text-base font-bold text-slate-900 dark:text-slate-100">
                                                <div className="flex size-7 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                                                    <HelpCircle className="size-4" />
                                                </div>
                                                <span>
                                                    Frequently Asked Questions
                                                </span>
                                            </CardTitle>
                                            <CardDescription className="text-xs sm:text-sm mt-0.5">
                                                Quick answers to common situations.
                                            </CardDescription>
                                        </div>
                                        <div className="relative w-full sm:w-64">
                                            <Search className="absolute left-2.5 top-2.5 size-3.5 text-slate-400" />
                                            <Input
                                                type="text"
                                                placeholder="Search questions..."
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(e.target.value)
                                                }
                                                className="h-8 pl-8 text-xs rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                                            />
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6 space-y-2.5">
                                    {filteredFaqs.length > 0 ? (
                                        filteredFaqs.map((faq) => (
                                            <FaqItem key={faq.question} faq={faq} />
                                        ))
                                    ) : (
                                        <div className="py-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                                            No questions matching &quot;
                                            {searchQuery}&quot; found.
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column: Reminders, Statuses, & Quick Links */}
                        <div className="space-y-6">
                            {/* Important Reminders */}
                            <Card className="border-amber-200/80 dark:border-amber-900/40 bg-amber-50/20 dark:bg-amber-950/10 shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader className="border-b border-amber-100 dark:border-amber-900/30 pb-3">
                                    <CardTitle className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-300">
                                        <div className="flex size-6 items-center justify-center rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400">
                                            <Lightbulb className="size-3.5" />
                                        </div>
                                        <span>Important Reminders</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-3">
                                    {help.reminders.map((reminder) => (
                                        <div
                                            key={reminder}
                                            className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                                        >
                                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                            <span className="leading-snug">
                                                {reminder}
                                            </span>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Status Legend */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-3">
                                    <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                                        <div className="flex size-6 items-center justify-center rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                            <Tag className="size-3.5" />
                                        </div>
                                        <span>Status Meanings</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    {Object.entries(statusGroups).map(
                                        ([group, items]) => (
                                            <div key={group} className="space-y-2">
                                                <p className="text-[11px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">
                                                    {group}
                                                </p>
                                                <div className="space-y-2">
                                                    {items.map((item) => (
                                                        <div
                                                            key={`${group}-${item.label}`}
                                                            className="rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800 p-2.5 text-xs"
                                                        >
                                                            <div className="font-semibold text-slate-900 dark:text-slate-200 mb-0.5">
                                                                {item.label}
                                                            </div>
                                                            <div className="text-slate-500 dark:text-slate-400 leading-snug">
                                                                {item.meaning}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ),
                                    )}
                                </CardContent>
                            </Card>

                            {/* Quick Action Links */}
                            <Card className="border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 pb-3">
                                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                        Quick Shortcuts
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 space-y-2">
                                    {help.quick_links.map((link) => (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 p-3 transition-all duration-200 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                    {link.label}
                                                </p>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                    {link.description}
                                                </p>
                                            </div>
                                            <ArrowRight className="size-4 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                                        </Link>
                                    ))}
                                </CardContent>
                            </Card>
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

