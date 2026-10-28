import { AnimatePresence, motion } from 'framer-motion';
import {
    AlertTriangle,
    Building2,
    Calendar,
    ChevronDown,
    Dices,
    Eye,
    Hand,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
    onSelectWinnerToApprove: (
        application: RentalApplication,
        notes?: string,
    ) => void;
    onViewApplication?: (application: RentalApplication) => void;
}

export function StallConflictSection({
    conflictGroups,
    onSelectWinnerToApprove,
    onViewApplication,
}: StallConflictSectionProps) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [activeStallFilter, setActiveStallFilter] = useState<number | 'all'>(
        'all',
    );
    const [selectedGroup, setSelectedGroup] = useState<ConflictGroup | null>(
        null,
    );
    const [isRaffleModalOpen, setIsRaffleModalOpen] = useState(false);
    const [isManualMode, setIsManualMode] = useState(false);
    const [overrideJustification, setOverrideJustification] = useState<
        string | null
    >(null);

    // Warning dialog state for early manual raffle override
    const [isWarningModalOpen, setIsWarningModalOpen] = useState(false);
    const [pendingGroup, setPendingGroup] = useState<ConflictGroup | null>(
        null,
    );

    const totalApplications = useMemo(
        () =>
            (conflictGroups || []).reduce(
                (sum, group) => sum + (group.applications?.length || 0),
                0,
            ),
        [conflictGroups],
    );

    const filteredGroups = useMemo(() => {
        if (!conflictGroups) return [];
        if (activeStallFilter === 'all') return conflictGroups;
        return conflictGroups.filter(
            (group) => group.stall_id === activeStallFilter,
        );
    }, [conflictGroups, activeStallFilter]);

    if (!conflictGroups || conflictGroups.length === 0) {
        return null;
    }

    const openRaffleModalDirectly = (
        group: ConflictGroup,
        manual: boolean,
        justification?: string,
    ) => {
        setSelectedGroup(group);
        setIsManualMode(manual);
        setOverrideJustification(justification || null);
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

    const getEstablishmentDisplay = (establishment: string) => {
        const establishmentMap: Record<string, string> = {
            bus_terminal: 'Bus Terminal',
            public_market: 'Public Market',
            public_gymnasium: 'Public Gymnasium',
            lambago_cafe_barangay_6: 'Lambago Cafe (Brgy 6)',
            lambago_cafe_barangay_3: 'Lambago Cafe (Brgy 3)',
            memory_square: 'Memory Square',
        };
        return (
            establishmentMap[establishment] || establishment.replace(/_/g, ' ')
        );
    };

    const formatStallDisplay = (
        stallNumber?: string | null,
        sectionName?: string | null,
    ) => {
        if (!stallNumber) return '';
        const formattedNumber = stallNumber
            .trim()
            .replace(/^#/, '')
            .split('-')
            .map((part, idx) =>
                idx === 0 && part.length > 2
                    ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
                    : part,
            )
            .join('-');

        const cleanSection = sectionName?.trim();
        if (!cleanSection) return formattedNumber;

        const sectionWithSuffix = /section$/i.test(cleanSection)
            ? cleanSection
            : `${cleanSection} section`;

        return `${formattedNumber} | ${sectionWithSuffix}`;
    };

    return (
        <>
            {/* Main Alert & Conflict Manager Container */}
            <div className="mb-3 sm:mb-4 rounded-xl border border-amber-300/80 dark:border-amber-500/30 bg-gradient-to-b from-amber-50/90 via-amber-50/40 to-slate-50 dark:from-amber-950/30 dark:via-[#161B26] dark:to-[#161B26] shadow-xs sm:shadow-sm overflow-hidden transition-all duration-300">
                {/* Clean Section Header Banner */}
                <div
                    onClick={() => setIsExpanded((prev) => !prev)}
                    className="p-2.5 sm:p-3.5 cursor-pointer select-none hover:bg-amber-100/30 dark:hover:bg-amber-900/10 transition-colors"
                >
                    <div className="flex items-start sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <div className="p-1.5 sm:p-2 rounded-lg bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/40 dark:border-amber-500/30 shrink-0 shadow-2xs">
                                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 dark:text-amber-400" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                    <h3 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                        Conflicting Stall Applications
                                    </h3>
                                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold bg-amber-500/20 dark:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-400/50 dark:border-amber-500/30">
                                        <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                        {conflictGroups.length}{' '}
                                        {conflictGroups.length === 1
                                            ? 'Stall'
                                            : 'Stalls'}{' '}
                                        • {totalApplications} Candidates
                                    </span>
                                </div>
                                <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5 hidden xs:block sm:block">
                                    Multiple vendors applied for the same stall.
                                    Conduct a raffle or manual selection.
                                </p>
                            </div>
                        </div>

                        <div className="shrink-0 pt-0.5 sm:pt-0">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setIsExpanded((prev) => !prev);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-semibold rounded-lg bg-amber-500/15 hover:bg-amber-500/25 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 border border-amber-400/40 dark:border-amber-500/30 transition-all duration-150 cursor-pointer shadow-2xs active:scale-95"
                            >
                                <span>
                                    {isExpanded ? 'Collapse' : 'Review'}
                                </span>
                                <motion.div
                                    animate={{ rotate: isExpanded ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronDown className="w-3.5 h-3.5" />
                                </motion.div>
                            </button>
                        </div>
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
                            <div className="border-t border-amber-200/80 dark:border-amber-500/20 p-2 sm:p-3.5 space-y-2.5 sm:space-y-3 bg-white/60 dark:bg-[#121620]/60">
                                {/* Multi-stall Tab Filter (when more than 1 stall has conflicts) */}
                                {conflictGroups.length > 1 && (
                                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0 mr-1">
                                            Stall:
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveStallFilter('all')
                                            }
                                            className={`px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 cursor-pointer text-xs ${
                                                activeStallFilter === 'all'
                                                    ? 'bg-amber-600 text-white shadow-2xs'
                                                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                            }`}
                                        >
                                            All ({conflictGroups.length})
                                        </button>
                                        {conflictGroups.map((group) => (
                                            <button
                                                key={group.stall_id}
                                                type="button"
                                                onClick={() =>
                                                    setActiveStallFilter(
                                                        group.stall_id,
                                                    )
                                                }
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold transition-all shrink-0 cursor-pointer text-xs ${
                                                    activeStallFilter ===
                                                    group.stall_id
                                                        ? 'bg-amber-600 text-white shadow-2xs'
                                                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                <span>
                                                    {formatStallDisplay(
                                                        group.stall_number,
                                                        group.applications[0]
                                                            ?.stall
                                                            ?.section_name ||
                                                            group
                                                                .applications[0]
                                                                ?.stall
                                                                ?.section,
                                                    )}
                                                </span>
                                                <span className="text-[10px] px-1 rounded bg-black/10 dark:bg-white/10">
                                                    {group.applications.length}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Stall Conflict Cards */}
                                <div className="space-y-2.5 sm:space-y-3">
                                    {filteredGroups.map((group) => {
                                        const scheduledDate =
                                            group.applications[0]
                                                ?.scheduled_raffle_at;
                                        const isOverdue =
                                            scheduledDate &&
                                            new Date(scheduledDate) <
                                                new Date();

                                        return (
                                            <div
                                                key={group.stall_id}
                                                className="bg-white dark:bg-[#161B26] rounded-xl border border-slate-200/90 dark:border-white/10 shadow-xs overflow-hidden transition-all"
                                            >
                                                {/* Header Bar */}
                                                <div className="p-2.5 sm:p-3 bg-slate-50/90 dark:bg-slate-900/70 border-b border-slate-100 dark:border-slate-800/80">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                        {/* Stall & Establishment Info */}
                                                        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap min-w-0">
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60 shadow-2xs">
                                                                {formatStallDisplay(
                                                                    group.stall_number,
                                                                    group
                                                                        .applications[0]
                                                                        ?.stall
                                                                        ?.section_name ||
                                                                        group
                                                                            .applications[0]
                                                                            ?.stall
                                                                            ?.section,
                                                                )}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                                                                <Building2 className="w-3 h-3 text-slate-400" />
                                                                {getEstablishmentDisplay(
                                                                    group.establishment,
                                                                )}
                                                            </span>
                                                            <Badge
                                                                variant="outline"
                                                                className="text-[10px] sm:text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800/60"
                                                            >
                                                                {
                                                                    group
                                                                        .applications
                                                                        .length
                                                                }{' '}
                                                                Candidates
                                                            </Badge>
                                                        </div>

                                                        {/* Desktop Action Buttons & Status */}
                                                        <div className="hidden sm:flex sm:items-center sm:gap-2 shrink-0">
                                                            {scheduledDate &&
                                                                (isOverdue ? (
                                                                    <span className="text-[11px] font-bold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-800/60 flex items-center gap-1.5 shadow-2xs animate-pulse">
                                                                        <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                                                                        Overdue:{' '}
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
                                                                    <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg border border-blue-200 dark:border-blue-800/60 flex items-center gap-1.5 shadow-2xs">
                                                                        <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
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
                                                                ))}
                                                            <Button
                                                                type="button"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleOpenRaffle(
                                                                        group,
                                                                        false,
                                                                    )
                                                                }
                                                                className="bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs h-7.5 px-3 rounded-lg shadow-2xs transition-all cursor-pointer active:scale-95"
                                                            >
                                                                <Dices className="w-3.5 h-3.5 mr-1" />
                                                                <span>
                                                                    Digital
                                                                    Raffle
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
                                                                className="border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs h-7.5 px-2.5 rounded-lg shadow-2xs transition-all cursor-pointer active:scale-95"
                                                            >
                                                                <Hand className="w-3.5 h-3.5 mr-1 text-blue-600 dark:text-blue-400" />
                                                                <span>
                                                                    Manual Pick
                                                                </span>
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    {/* Mobile Scheduled Banner Strip (if scheduled) */}
                                                    {scheduledDate && (
                                                        <div className="mt-2 sm:hidden">
                                                            {isOverdue ? (
                                                                <span className="text-[10px] font-bold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/60 px-2 py-0.5 rounded-md border border-red-200 dark:border-red-800/60 flex items-center gap-1 shadow-2xs animate-pulse">
                                                                    <AlertTriangle className="w-3 h-3 text-red-600 dark:text-red-400 shrink-0" />
                                                                    Overdue:{' '}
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
                                                                <span className="text-[10px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-800/60 flex items-center gap-1 shadow-2xs">
                                                                    <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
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
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Candidate Applications List / Grid */}
                                                <div className="p-2 sm:p-3">
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1.5 sm:gap-2">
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
                                                                        className="flex items-center justify-between p-2 rounded-lg bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700/60 transition-all group"
                                                                    >
                                                                        <div className="flex items-center gap-2 min-w-0">
                                                                            {/* Candidate Number */}
                                                                            <span className="flex items-center justify-center h-5 w-5 rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] shrink-0 border border-indigo-200/60 dark:border-indigo-800/60">
                                                                                #
                                                                                {index +
                                                                                    1}
                                                                            </span>

                                                                            {/* Avatar */}
                                                                            <Avatar className="h-7 w-7 border border-white shadow-2xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 shrink-0">
                                                                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[10px] font-semibold">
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

                                                                            {/* Vendor Details */}
                                                                            <div className="flex flex-col leading-tight min-w-0">
                                                                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                                                    {
                                                                                        vendorName
                                                                                    }
                                                                                </span>
                                                                                <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                                                                                    <span className="font-mono">
                                                                                        #APP-
                                                                                        {String(
                                                                                            app.application_id,
                                                                                        ).padStart(
                                                                                            4,
                                                                                            '0',
                                                                                        )}
                                                                                    </span>
                                                                                    {app
                                                                                        .vendor
                                                                                        ?.contact_number && (
                                                                                        <>
                                                                                            <span>
                                                                                                •
                                                                                            </span>
                                                                                            <span className="truncate max-w-[80px] sm:max-w-[100px]">
                                                                                                {
                                                                                                    app
                                                                                                        .vendor
                                                                                                        .contact_number
                                                                                                }
                                                                                            </span>
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        {/* Quick View Button */}
                                                                        {onViewApplication && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    onViewApplication(
                                                                                        app,
                                                                                    )
                                                                                }
                                                                                title="View Application Details"
                                                                                className="inline-flex items-center gap-1 px-1.5 py-1 text-[10px] font-medium text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded transition-colors cursor-pointer shrink-0 ml-1"
                                                                            >
                                                                                <Eye className="w-3.5 h-3.5" />
                                                                                <span className="hidden xs:inline sm:hidden">
                                                                                    View
                                                                                </span>
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                );
                                                            },
                                                        )}
                                                    </div>

                                                    {/* Mobile Action Buttons Bar (Full-width clean 2-button grid on mobile screens) */}
                                                    <div className="grid grid-cols-2 gap-2 mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 sm:hidden">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            onClick={() =>
                                                                handleOpenRaffle(
                                                                    group,
                                                                    false,
                                                                )
                                                            }
                                                            className="w-full bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs h-8 rounded-lg shadow-2xs transition-all cursor-pointer active:scale-95"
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
                                                            className="w-full border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs h-8 rounded-lg shadow-2xs transition-all cursor-pointer active:scale-95"
                                                        >
                                                            <Hand className="w-3.5 h-3.5 mr-1 text-blue-600 dark:text-blue-400" />
                                                            <span>
                                                                Manual Pick
                                                            </span>
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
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
                    overrideJustification={overrideJustification}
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
                    onConfirmProceed={(reason) => {
                        openRaffleModalDirectly(pendingGroup, true, reason);
                    }}
                />
            )}
        </>
    );
}
