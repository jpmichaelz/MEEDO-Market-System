import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronDown,
    CircleHelp,
    ExternalLink,
    Lightbulb,
    ListOrdered,
    Tags,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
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
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { cn } from '@/lib/utils';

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
            <div className="rounded-lg border border-slate-200 bg-white">
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
                    <span className="text-sm font-medium text-slate-900">
                        {faq.question}
                    </span>
                    <ChevronDown
                        className={cn(
                            'size-4 shrink-0 text-slate-500 transition-transform',
                            open && 'rotate-180',
                        )}
                    />
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <p className="border-t border-slate-100 px-4 py-3 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                    </p>
                </CollapsibleContent>
            </div>
        </Collapsible>
    );
}

export default function HelpIndex({ help }: { help: HelpContent }) {
    const statusGroups = groupStatuses(help.statuses);

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Help & Support" />

            <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-start gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                            <CircleHelp className="size-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                                    {help.title}
                                </h1>
                                <Badge variant="secondary">{help.role_label}</Badge>
                            </div>
                            <p className="mt-1 text-sm text-slate-600">
                                {help.subtitle}
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-slate-700">
                                {help.overview}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <ListOrdered className="size-4 text-blue-600" />
                                    What to do
                                </CardTitle>
                                <CardDescription>
                                    Follow these steps for your role in MEEDO.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {help.steps.map((step, index) => (
                                    <div
                                        key={step.title}
                                        className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/80 p-3.5"
                                    >
                                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900">
                                                {step.title.replace(/^\d+\.\s*/, '')}
                                            </h3>
                                            <p className="mt-1 text-sm leading-relaxed text-slate-600">
                                                {step.body}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Frequently asked questions
                                </CardTitle>
                                <CardDescription>
                                    Common situations for {help.role_label}s.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {help.faqs.map((faq) => (
                                    <FaqItem key={faq.question} faq={faq} />
                                ))}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Lightbulb className="size-4 text-amber-600" />
                                    Remember
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5">
                                {help.reminders.map((reminder) => (
                                    <div
                                        key={reminder}
                                        className="flex gap-2 text-sm text-slate-700"
                                    >
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                        <span>{reminder}</span>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Tags className="size-4 text-slate-600" />
                                    Status meanings
                                </CardTitle>
                                <CardDescription>
                                    Quick reference for labels you will see.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {Object.entries(statusGroups).map(
                                    ([group, items]) => (
                                        <div key={group}>
                                            <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                                {group}
                                            </p>
                                            <ul className="space-y-2">
                                                {items.map((item) => (
                                                    <li
                                                        key={`${group}-${item.label}`}
                                                        className="text-sm"
                                                    >
                                                        <span className="font-medium text-slate-900">
                                                            {item.label}
                                                        </span>
                                                        <span className="text-slate-500">
                                                            {' '}
                                                            — {item.meaning}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ),
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Quick links
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {help.quick_links.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="flex items-start justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2.5 transition-colors hover:border-blue-200 hover:bg-blue-50/50"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">
                                                {link.label}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {link.description}
                                            </p>
                                        </div>
                                        <ExternalLink className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
                                    </Link>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
