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
}

export const ISSUE_TYPE_OPTIONS: IssueTypeOption[] = [
    {
        value: 'electrical',
        label: 'Electrical Fault',
        description: 'Wiring, power outlet sparks, breaker tripping, stall lights',
        icon: Zap,
        accentColor: 'text-amber-500 bg-amber-500/10 border-amber-500/30',
    },
    {
        value: 'plumbing',
        label: 'Plumbing / Water Leak',
        description: 'Broken pipes, sink faucet leak, clogged drain, aisle puddle',
        icon: Wrench,
        accentColor: 'text-blue-500 bg-blue-500/10 border-blue-500/30',
    },
    {
        value: 'roof_leak',
        label: 'Roof Leak / Ceiling',
        description: 'Rainwater penetration, damaged roof sheets, dripping ceiling',
        icon: Layers,
        accentColor: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/30',
    },
    {
        value: 'structural',
        label: 'Structural Damage',
        description: 'Cracked concrete, bent rolling shutter, damaged tile flooring',
        icon: Building2,
        accentColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30',
    },
    {
        value: 'pest_control',
        label: 'Pest Control',
        description: 'Rodents, cockroaches, flies, insect infestation hazards',
        icon: Flame,
        accentColor: 'text-rose-500 bg-rose-500/10 border-rose-500/30',
    },
    {
        value: 'cleanliness',
        label: 'Cleanliness & Waste',
        description: 'Garbage pile-up, foul odor, hallway obstruction',
        icon: Sparkles,
        accentColor: 'text-teal-500 bg-teal-500/10 border-teal-500/30',
    },
    {
        value: 'other',
        label: 'Other Physical Issue',
        description: 'General repairs, fixture adjustment, safety hazards',
        icon: AlertCircle,
        accentColor: 'text-purple-500 bg-purple-500/10 border-purple-500/30',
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
        }
    );
};

