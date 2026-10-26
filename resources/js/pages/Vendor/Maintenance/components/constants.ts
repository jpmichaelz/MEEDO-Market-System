import {
    AlertCircle,
    Building2,
    CheckCircle2,
    Clock,
    Flame,
    Layers,
    ShieldAlert,
    Sparkles,
    Wrench,
    XCircle,
    Zap,
} from 'lucide-react';
import type React from 'react';
import type { TicketIssueType, TicketPriority, TicketStatus } from '@/types';

export interface IssueTypeOption {
    value: TicketIssueType;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    bgClass: string;
    borderClass: string;
    activeClass: string;
    badgeClass: string;
}

export const ISSUE_TYPE_OPTIONS: IssueTypeOption[] = [
    {
        value: 'electrical',
        label: 'Electrical Fault',
        description: 'Wiring, power outlet sparks, breaker tripping, stall lights',
        icon: Zap,
        accentColor: 'text-amber-500 bg-amber-500/15 border-amber-500/30',
        bgClass: 'bg-amber-500/[0.05] hover:bg-amber-500/[0.09] dark:bg-amber-500/[0.08] dark:hover:bg-amber-500/14',
        borderClass: 'border-amber-500/25 hover:border-amber-500/40 dark:border-amber-500/25',
        activeClass: 'bg-amber-50/90 dark:bg-amber-950/45 border-amber-500 ring-2 ring-amber-500/25 shadow-xs',
        badgeClass: 'bg-amber-600 text-white',
    },
    {
        value: 'plumbing',
        label: 'Plumbing / Water Leak',
        description: 'Broken pipes, sink faucet leak, clogged drain, aisle puddle',
        icon: Wrench,
        accentColor: 'text-blue-500 bg-blue-500/15 border-blue-500/30',
        bgClass: 'bg-blue-500/[0.05] hover:bg-blue-500/[0.09] dark:bg-blue-500/[0.08] dark:hover:bg-blue-500/14',
        borderClass: 'border-blue-500/25 hover:border-blue-500/40 dark:border-blue-500/25',
        activeClass: 'bg-blue-50/90 dark:bg-blue-950/45 border-blue-500 ring-2 ring-blue-500/25 shadow-xs',
        badgeClass: 'bg-blue-600 text-white',
    },
    {
        value: 'roof_leak',
        label: 'Roof Leak / Ceiling',
        description: 'Rainwater penetration, damaged roof sheets, dripping ceiling',
        icon: Layers,
        accentColor: 'text-indigo-500 bg-indigo-500/15 border-indigo-500/30',
        bgClass: 'bg-indigo-500/[0.05] hover:bg-indigo-500/[0.09] dark:bg-indigo-500/[0.08] dark:hover:bg-indigo-500/14',
        borderClass: 'border-indigo-500/25 hover:border-indigo-500/40 dark:border-indigo-500/25',
        activeClass: 'bg-indigo-50/90 dark:bg-indigo-950/45 border-indigo-500 ring-2 ring-indigo-500/25 shadow-xs',
        badgeClass: 'bg-indigo-600 text-white',
    },
    {
        value: 'structural',
        label: 'Structural Damage',
        description: 'Cracked concrete, bent rolling shutter, damaged tile flooring',
        icon: Building2,
        accentColor: 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30',
        bgClass: 'bg-emerald-500/[0.05] hover:bg-emerald-500/[0.09] dark:bg-emerald-500/[0.08] dark:hover:bg-emerald-500/14',
        borderClass: 'border-emerald-500/25 hover:border-emerald-500/40 dark:border-emerald-500/25',
        activeClass: 'bg-emerald-50/90 dark:bg-emerald-950/45 border-emerald-500 ring-2 ring-emerald-500/25 shadow-xs',
        badgeClass: 'bg-emerald-600 text-white',
    },
    {
        value: 'pest_control',
        label: 'Pest Control',
        description: 'Rodents, cockroaches, flies, insect infestation hazards',
        icon: Flame,
        accentColor: 'text-rose-500 bg-rose-500/15 border-rose-500/30',
        bgClass: 'bg-rose-500/[0.05] hover:bg-rose-500/[0.09] dark:bg-rose-500/[0.08] dark:hover:bg-rose-500/14',
        borderClass: 'border-rose-500/25 hover:border-rose-500/40 dark:border-rose-500/25',
        activeClass: 'bg-rose-50/90 dark:bg-rose-950/45 border-rose-500 ring-2 ring-rose-500/25 shadow-xs',
        badgeClass: 'bg-rose-600 text-white',
    },
    {
        value: 'cleanliness',
        label: 'Cleanliness & Waste',
        description: 'Garbage pile-up, foul odor, hallway obstruction',
        icon: Sparkles,
        accentColor: 'text-teal-500 bg-teal-500/15 border-teal-500/30',
        bgClass: 'bg-teal-500/[0.05] hover:bg-teal-500/[0.09] dark:bg-teal-500/[0.08] dark:hover:bg-teal-500/14',
        borderClass: 'border-teal-500/25 hover:border-teal-500/40 dark:border-teal-500/25',
        activeClass: 'bg-teal-50/90 dark:bg-teal-950/45 border-teal-500 ring-2 ring-teal-500/25 shadow-xs',
        badgeClass: 'bg-teal-600 text-white',
    },
    {
        value: 'other',
        label: 'Other Physical Issue',
        description: 'General repairs, fixture adjustment, safety hazards',
        icon: AlertCircle,
        accentColor: 'text-purple-500 bg-purple-500/15 border-purple-500/30',
        bgClass: 'bg-purple-500/[0.05] hover:bg-purple-500/[0.09] dark:bg-purple-500/[0.08] dark:hover:bg-purple-500/14',
        borderClass: 'border-purple-500/25 hover:border-purple-500/40 dark:border-purple-500/25',
        activeClass: 'bg-purple-50/90 dark:bg-purple-950/45 border-purple-500 ring-2 ring-purple-500/25 shadow-xs',
        badgeClass: 'bg-purple-600 text-white',
    },
];

export const CATEGORY_QUICK_TAGS: Record<TicketIssueType, string[]> = {
    electrical: [
        'Power outlet not working',
        'Sparking wires / outlet',
        'Breaker tripping frequently',
        'Stall light broken / flickering',
    ],
    plumbing: [
        'Water leaking under sink',
        'Faucet is broken / dripping',
        'Drain is clogged / overflowing',
        'Water supply cut off',
    ],
    roof_leak: [
        'Ceiling dripping during rain',
        'Damaged roof sheet above stall',
        'Water leaking onto merchandise',
    ],
    structural: [
        'Rolling shutter stuck / damaged',
        'Cracked concrete or wall',
        'Broken floor tiles / trip hazard',
        'Damaged stall lock / latch',
    ],
    pest_control: [
        'Rodent activity spotted',
        'Cockroach / insect infestation',
        'Pest droppings found',
    ],
    cleanliness: [
        'Garbage pile-up nearby',
        'Strong foul odor in section',
        'Drain canal needs cleaning',
    ],
    other: [
        'Broken shelf or fixture',
        'Safety hazard in walkway',
        'General repair needed',
    ],
};

export const getIssueOption = (type: TicketIssueType): IssueTypeOption => {
    return (
        ISSUE_TYPE_OPTIONS.find((o) => o.value === type) || {
            value: type,
            label: type.replace('_', ' '),
            description: 'General maintenance request',
            icon: AlertCircle,
            accentColor: 'text-slate-500 bg-slate-100 border-slate-200',
            bgClass:
                'bg-slate-500/[0.05] hover:bg-slate-500/[0.09] dark:bg-slate-500/[0.08]',
            borderClass:
                'border-slate-500/25 hover:border-slate-500/40 dark:border-slate-500/25',
            activeClass:
                'bg-slate-50 dark:bg-slate-900 border-slate-500 ring-2 ring-slate-500/25 shadow-xs',
            badgeClass: 'bg-slate-600 text-white',
        }
    );
};

