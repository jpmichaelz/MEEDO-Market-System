import { Head } from '@inertiajs/react';
import {
    CircleHelp,
    Compass,
    HelpCircle,
    ListOrdered,
    Sparkles,
    Tag,
} from 'lucide-react';
import React, { useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { FaqsTab } from './tabs/FaqsTab';
import { QuickActionsTab } from './tabs/QuickActionsTab';
import { StatusTab } from './tabs/StatusTab';
import { StepsTab } from './tabs/StepsTab';
import type { HelpContent } from './types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Help & Support', href: '/help' },
];

function HelpIndex({ help }: { help: HelpContent }) {
    const [activeTab, setActiveTab] = useState<'steps' | 'faqs' | 'status' | 'actions'>('steps');

    const hasQuickLinks = Boolean(help.quick_links && help.quick_links.length > 0);

    return (
        <>
            <Head title="Help & Support" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2.5 sm:space-y-3">
                    {/* Top Hero Container */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300">
                        {/* Header Banner */}
                        <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 p-3.5 sm:p-4 md:p-5 text-white">
                            <div className="absolute -top-12 -right-12 size-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
                            <div className="absolute -bottom-12 -left-12 size-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

                            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
                                <div className="space-y-1.5 max-w-3xl">
                                    <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-blue-200 backdrop-blur-md">
                                        <Sparkles className="size-3 text-blue-300" />
                                        <span>MEEDO System Guide</span>
                                        <span className="opacity-40">•</span>
                                        <span className="text-white font-bold">
                                            {help.role_label}
                                        </span>
                                    </div>

                                    <h1 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-white">
                                        {help.title}
                                    </h1>

                                    <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed font-normal">
                                        {help.subtitle}
                                    </p>

                                    {help.overview && (
                                        <div className="pt-1">
                                            <div className="rounded-lg border border-white/15 bg-white/10 p-2.5 sm:p-3 backdrop-blur-md text-xs text-blue-50 leading-relaxed">
                                                <span className="font-bold text-blue-200 uppercase text-[9px] tracking-wider block mb-0.5">
                                                    Role Overview
                                                </span>
                                                {help.overview}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="hidden md:flex shrink-0 items-center justify-center p-2">
                                    <div className="flex size-14 lg:size-16 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-blue-200 shadow-inner backdrop-blur-xl">
                                        <CircleHelp className="size-7 lg:size-8 text-blue-300" />
                                    </div>
                                </div>
                            </div>
                        </div>                        {/* Navigation Tabs Bar - Horizontally scrollable on mobile, compact pills */}
                        <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-[#161B26] px-2.5 sm:px-4 py-2 sm:py-2.5 overflow-x-auto no-scrollbar">
                            <div role="tablist" aria-label="Help Documentation Sections" className="inline-flex items-center gap-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 p-1 border border-slate-300/70 dark:border-slate-800 min-w-max">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'steps'}
                                    onClick={() => setActiveTab('steps')}
                                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                                        activeTab === 'steps'
                                            ? 'bg-white dark:bg-[#161B26] text-blue-700 dark:text-blue-300 shadow-xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <ListOrdered className="size-3.5" />
                                    <span>Workflow Guide</span>
                                    <span
                                        className={`h-4 min-w-4 px-1 rounded-full text-[10px] flex items-center justify-center font-bold ml-0.5 ${
                                            activeTab === 'steps'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                        }`}
                                    >
                                        {help.steps.length}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'faqs'}
                                    onClick={() => setActiveTab('faqs')}
                                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                                        activeTab === 'faqs'
                                            ? 'bg-white dark:bg-[#161B26] text-blue-700 dark:text-blue-300 shadow-xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <HelpCircle className="size-3.5" />
                                    <span>FAQs & Help</span>
                                    <span
                                        className={`h-4 min-w-4 px-1 rounded-full text-[10px] flex items-center justify-center font-bold ml-0.5 ${
                                            activeTab === 'faqs'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                        }`}
                                    >
                                        {help.faqs.length}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'status'}
                                    onClick={() => setActiveTab('status')}
                                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                                        activeTab === 'status'
                                            ? 'bg-white dark:bg-[#161B26] text-blue-700 dark:text-blue-300 shadow-xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <Tag className="size-3.5" />
                                    <span>Status Guide & Reminders</span>
                                    <span
                                        className={`h-4 min-w-4 px-1 rounded-full text-[10px] flex items-center justify-center font-bold ml-0.5 ${
                                            activeTab === 'status'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                        }`}
                                    >
                                        {help.statuses.length}
                                    </span>
                                </button>

                                {hasQuickLinks && (
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={activeTab === 'actions'}
                                        onClick={() => setActiveTab('actions')}
                                        className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                                            activeTab === 'actions'
                                                ? 'bg-white dark:bg-[#161B26] text-blue-700 dark:text-blue-300 shadow-xs'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <Compass className="size-3.5" />
                                        <span>Quick Shortcuts</span>
                                        <span
                                            className={`h-4 min-w-4 px-1 rounded-full text-[10px] flex items-center justify-center font-bold ml-0.5 ${
                                                activeTab === 'actions'
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                            }`}
                                        >
                                            {help.quick_links?.length}
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tab Content Workspace with hardened elevation */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] p-2 sm:p-2.5 md:p-3.5 shadow-md sm:shadow-lg dark:shadow-2xl transition-all duration-300">
                        {activeTab === 'steps' && (
                            <StepsTab
                                steps={help.steps}
                                roleLabel={help.role_label}
                            />
                        )}

                        {activeTab === 'faqs' && (
                            <FaqsTab faqs={help.faqs} />
                        )}

                        {activeTab === 'status' && (
                            <StatusTab
                                statuses={help.statuses}
                                reminders={help.reminders}
                            />
                        )}

                        {activeTab === 'actions' && hasQuickLinks && (
                            <QuickActionsTab
                                quickLinks={help.quick_links}
                                roleLabel={help.role_label}
                            />
                        )}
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
