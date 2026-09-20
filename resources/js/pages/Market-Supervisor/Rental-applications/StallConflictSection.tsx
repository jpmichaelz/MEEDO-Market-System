import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertTriangle,
    Building2,
    Calendar,
    ChevronDown,
    Dices,
    Hand,
} from 'lucide-react';
import { useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EarlyManualSelectionWarningDialog } from './Dialog/EarlyManualSelectionWarningDialog';
import { RaffleDrawModal } from './Dialog/RaffleDrawModal';
import type { RentalApplication } from './types';

export interface ConflictGroup {
    stall_id: number;
    stall_number: string;
    establishment: string;
    competing_count: number;
    applications: RentalApplication[];
}

interface StallConflictSectionProps {
    conflictGroups: ConflictGroup[];
    onSelectWinnerToApprove: (application: RentalApplication) => void;
}

export function StallConflictSection({
    conflictGroups,
    onSelectWinnerToApprove,
}: StallConflictSectionProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<ConflictGroup | null>(
        null,
    );
    const [isRaffleModalOpen, setIsRaffleModalOpen] = useState(false);
    const [isManualMode, setIsManualMode] = useState(false);

    // Warning dialog state for early manual raffle override
    const [isWarningModalOpen, setIsWarningModalOpen] = useState(false);
    const [pendingGroup, setPendingGroup] = useState<ConflictGroup | null>(
        null,
    );

    if (!conflictGroups || conflictGroups.length === 0) {
        return null;
    }

    const openRaffleModalDirectly = (group: ConflictGroup, manual: boolean) => {
        setSelectedGroup(group);
        setIsManualMode(manual);
        setIsRaffleModalOpen(true);
    };

    const handleOpenRaffle = (group: ConflictGroup, manual = false) => {
        const scheduledDate = group.applications[0]?.scheduled_raffle_at;
        if (manual && scheduledDate && new Date(scheduledDate) > new Date()) {
            setPendingGroup(group);
            setIsWarningModalOpen(true);
            return;
        }
        openRaffleModalDirectly(group, manual);
    };

    const getInitials = (first?: string, last?: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase() || 'V';
    };

    const totalApplications = conflictGroups.reduce(
        (sum, group) => sum + (group.applications?.length || 0),
        0,
    );

    return (
        <>
            {/* Required Action Container Theme */}
            <div className="mb-3 sm:mb-4 rounded-xl border border-amber-300 dark:border-amber-900/70 bg-amber-50/70 dark:bg-amber-950/25 p-2.5 sm:p-3.5 shadow-xs transition-all duration-200">
                {/* Section Header with Expand / Collapse Toggle */}
                <div
                    onClick={() => setIsExpanded((prev) => !prev)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer select-none"
                >
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <div className="p-1.5 sm:p-2 rounded-lg bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 shrink-0">
                            <AlertTriangle className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                <h3 className="font-bold text-xs sm:text-sm text-amber-950 dark:text-amber-100 truncate">
                                    Action Required: Conflicting Applications
                                </h3>
                                <span className="inline-flex items-center px-1.5 sm:px-2 py-0.2 rounded text-[10px] sm:text-[11px] font-bold bg-amber-600 text-white shadow-2xs">
                                    {conflictGroups.length}{' '}
                                    {conflictGroups.length === 1
                                        ? 'Stall'
                                        : 'Stalls'}{' '}
                                    ({totalApplications} Applicants)
                                </span>
                            </div>
                            <p className="text-[11px] sm:text-xs text-amber-900/80 dark:text-amber-300/90 mt-0.5 truncate">
                                {isExpanded
                                    ? 'Multiple applicants are competing for the same stall location. Conduct a raffle draw to pick the winner.'
                                    : 'Click to view conflicting stall details and conduct raffle draws.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-end shrink-0">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsExpanded((prev) => !prev);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-200/80 hover:bg-amber-200 dark:bg-amber-900/60 dark:hover:bg-amber-900/80 text-amber-900 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/60 transition-all duration-200 cursor-pointer shadow-2xs active:scale-95"
                        >
                            <span>{isExpanded ? 'Hide' : 'View Details'}</span>
                            <motion.div
                                animate={{ rotate: isExpanded ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ChevronDown className="w-3.5 h-3.5" />
                            </motion.div>
                        </button>
                    </div>
                </div>

                {/* Animated Collapsible Body */}
                <AnimatePresence initial={false}>
                    {isExpanded && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                                duration: 0.25,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                            className="overflow-hidden"
                        >
                            <div className="space-y-3 pt-3 mt-3 border-t border-amber-200/80 dark:border-amber-900/60">
                                {conflictGroups.map((group) => {
                                    const scheduledDate =
                                        group.applications[0]
                                            ?.scheduled_raffle_at;
                                    const isOverdue =
                                        scheduledDate &&
                                        new Date(scheduledDate) < new Date();

                                    return (
                                        <div
                                            key={group.stall_id}
                                            className="bg-slate-50 dark:bg-slate-900 rounded-lg border border-amber-200 dark:border-amber-900/60 shadow-xs overflow-hidden"
                                        >
                                            {/* Stall Header Bar */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 bg-amber-100/50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900/60">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-slate-900 dark:text-white tracking-tight">
                                                        Stall #
                                                        {group.stall_number}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                                                        <Building2 className="w-3 h-3 text-slate-400" />
                                                        {group.establishment}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 flex-wrap">
                                                    {scheduledDate ? (
                                                        isOverdue ? (
                                                            <span className="text-[11px] font-bold text-red-900 dark:text-red-200 bg-red-100 dark:bg-red-950/80 px-2 py-0.5 rounded-md border border-red-300 dark:border-red-800 flex items-center gap-1 animate-pulse">
                                                                <AlertTriangle className="w-3 h-3 text-red-600 dark:text-red-400 shrink-0" />
                                                                Raffle Overdue:{' '}
                                                                {new Date(
                                                                    scheduledDate,
                                                                ).toLocaleString(
                                                                    'en-US',
                                                                    {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        hour: 'numeric',
                                                                        minute: '2-digit',
                                                                    },
                                                                )}
                                                            </span>
                                                        ) : (
                                                            <span className="text-[11px] font-bold text-blue-900 dark:text-blue-200 bg-blue-100 dark:bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-300 dark:border-blue-800 flex items-center gap-1">
                                                                <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                                                Scheduled:{' '}
                                                                {new Date(
                                                                    scheduledDate,
                                                                ).toLocaleString(
                                                                    'en-US',
                                                                    {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        hour: 'numeric',
                                                                        minute: '2-digit',
                                                                    },
                                                                )}
                                                            </span>
                                                        )
                                                    ) : (
                                                        <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200 bg-amber-200/80 dark:bg-amber-900/80 px-2 py-0.5 rounded-md border border-amber-300 dark:border-amber-800">
                                                            {
                                                                group
                                                                    .applications
                                                                    .length
                                                            }{' '}
                                                            Competing Applicants
                                                        </span>
                                                    )}
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleOpenRaffle(
                                                                group,
                                                                false,
                                                            )
                                                        }
                                                        className="bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs h-7.5 px-3 rounded-lg shadow-2xs transition-colors shrink-0"
                                                    >
                                                        <Dices className="w-3.5 h-3.5 mr-1" />
                                                        <span>
                                                            Digital Raffle
                                                        </span>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            handleOpenRaffle(
                                                                group,
                                                                true,
                                                            )
                                                        }
                                                        className="border-blue-500 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 font-bold text-xs h-7.5 px-3 rounded-lg shadow-2xs transition-colors shrink-0"
                                                    >
                                                        <Hand className="w-3.5 h-3.5 mr-1" />
                                                        <span>
                                                            Manual Raffle
                                                        </span>
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Applicants List */}
                                            <div className="p-2.5 space-y-1.5">
                                                {group.applications.map(
                                                    (app, index) => {
                                                        const vendorName =
                                                            `${app.vendor?.first_name || ''} ${app.vendor?.last_name || ''}`.trim() ||
                                                            'Vendor';

                                                        return (
                                                            <div
                                                                key={
                                                                    app.application_id
                                                                }
                                                                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                                                            >
                                                                <div className="flex items-center gap-2.5 min-w-0">
                                                                    {/* Candidate Index Pill */}
                                                                    <span className="flex items-center justify-center h-5 w-5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold text-[10px] shrink-0 border border-indigo-200/60 dark:border-indigo-800/60">
                                                                        #
                                                                        {index +
                                                                            1}
                                                                    </span>

                                                                    {/* Avatar */}
                                                                    <div className="relative flex-shrink-0">
                                                                        <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border border-white shadow-xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900">
                                                                            <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[10px] sm:text-xs font-semibold">
                                                                                {getInitials(
                                                                                    app
                                                                                        .vendor
                                                                                        ?.first_name,
                                                                                    app
                                                                                        .vendor
                                                                                        ?.last_name,
                                                                                )}
                                                                            </AvatarFallback>
                                                                        </Avatar>
                                                                        <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
                                                                    </div>

                                                                    {/* Vendor Details */}
                                                                    <div className="flex flex-col leading-tight min-w-0">
                                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                                            <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight truncate">
                                                                                {
                                                                                    vendorName
                                                                                }
                                                                            </span>
                                                                            <span className="text-[9px] font-mono font-medium px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                                                                #APP-
                                                                                {String(
                                                                                    app.application_id,
                                                                                ).padStart(
                                                                                    4,
                                                                                    '0',
                                                                                )}
                                                                            </span>
                                                                        </div>
                                                                        <span className="text-[10px] text-muted-foreground truncate">
                                                                            {app
                                                                                .vendor
                                                                                ?.contact_number ||
                                                                                app
                                                                                    .vendor
                                                                                    ?.email}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {selectedGroup && (
                <RaffleDrawModal
                    open={isRaffleModalOpen}
                    onOpenChange={setIsRaffleModalOpen}
                    stallNumber={selectedGroup.stall_number}
                    establishment={selectedGroup.establishment}
                    applications={selectedGroup.applications}
                    onConfirmWinner={onSelectWinnerToApprove}
                    defaultManualMode={isManualMode}
                />
            )}

            {pendingGroup && (
                <EarlyManualSelectionWarningDialog
                    open={isWarningModalOpen}
                    onOpenChange={setIsWarningModalOpen}
                    stallNumber={pendingGroup.stall_number}
                    establishment={pendingGroup.establishment}
                    scheduledDate={
                        pendingGroup.applications[0]?.scheduled_raffle_at ||
                        null
                    }
                    onConfirmProceed={() => {
                        openRaffleModalDirectly(pendingGroup, true);
                    }}
                />
            )}
        </>
    );
}

