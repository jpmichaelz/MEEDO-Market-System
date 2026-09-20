import type { MaintenanceTicket, TicketPriority, TicketStatus } from '@/types';
import {
    Calendar,
    CheckCircle2,
    Clock,
    Eye,
    ImagePlus,
    ShieldAlert,
    UserCheck,
    Wrench,
    XCircle,
} from 'lucide-react';
import React from 'react';
import { getIssueOption } from './constants';

interface MaintenanceTicketCardProps {
    ticket: MaintenanceTicket;
    onPreviewPhoto: (url: string) => void;
}

const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
        case 'pending':
            return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
                    <Clock className="w-3 h-3 text-amber-500 animate-pulse" />{' '}
                    Pending Review
                </span>
            );
        case 'in_progress':
            return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300">
                    <Wrench className="w-3 h-3 text-blue-500 animate-spin" />{' '}
                    Under Repair
                </span>
            );
        case 'resolved':
            return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />{' '}
                    Resolved
                </span>
            );
        case 'cancelled':
            return (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 border border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                    <XCircle className="w-3 h-3 text-slate-400" /> Cancelled
                </span>
            );
    }
};

const getPriorityBadge = (priority: TicketPriority) => {
    switch (priority) {
        case 'urgent':
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 border border-rose-300 text-rose-700 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300">
                    <ShieldAlert className="w-3 h-3 text-rose-600 animate-bounce" />{' '}
                    Urgent
                </span>
            );
        case 'high':
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 border border-orange-200 text-orange-700 dark:bg-orange-950/40 dark:border-orange-800 dark:text-orange-300">
                    High Priority
                </span>
            );
        case 'medium':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                    Medium
                </span>
            );
        case 'low':
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-50 text-slate-500 border border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800">
                    Low
                </span>
            );
    }
};

export const MaintenanceTicketCard: React.FC<MaintenanceTicketCardProps> = ({
    ticket,
    onPreviewPhoto,
}) => {
    const issueOpt = getIssueOption(ticket.issue_type);
    const IssueIcon = issueOpt.icon;

    return (
        <div className="bg-slate-50 dark:bg-[#161B26] rounded-2xl border border-slate-200/90 dark:border-slate-800/90 p-3.5 sm:p-5 shadow-2xs hover:shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200">
            {/* Card Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="font-mono font-bold text-[11px] sm:text-xs bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-200 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg border border-slate-200/80 dark:border-slate-700">
                        {ticket.ticket_number}
                    </span>
                    {getStatusBadge(ticket.status)}
                    {getPriorityBadge(ticket.priority)}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                        <IssueIcon className="w-3 h-3 text-blue-500" />
                        <span>{issueOpt.label}</span>
                    </span>
                </div>

                <div className="flex items-center gap-1 text-[11px] sm:text-xs font-medium text-slate-400 dark:text-slate-500">
                    <Calendar className="h-3 w-3 text-slate-400" />
                    <span>
                        {new Date(ticket.created_at).toLocaleDateString(
                            'en-US',
                            {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                            },
                        )}
                    </span>
                </div>
            </div>

            {/* Card Body Row */}
            <div className="mt-3 sm:mt-4 flex flex-col-reverse md:flex-row gap-3 sm:gap-4">
                <div className="flex-1 space-y-2.5 min-w-0">
                    <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                {ticket.title}
                            </h3>
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-[11px] font-semibold border border-blue-200/60 dark:border-blue-800/40">
                                Stall #{ticket.stall?.stall_number || 'N/A'} (
                                {ticket.stall?.section?.section_name ||
                                    ticket.stall?.establishment?.name ||
                                    'Main Market'}
                                )
                            </span>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 whitespace-pre-line break-words">
                            {ticket.description}
                        </p>
                    </div>

                    {/* Supervisor Resolution Box */}
                    {ticket.resolution_notes && (
                        <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                            <div className="font-bold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                <span>Supervisor Resolution:</span>
                            </div>
                            <p className="mt-1 leading-relaxed pl-5 break-words">
                                {ticket.resolution_notes}
                            </p>
                            {ticket.resolved_at && (
                                <p className="text-[10px] sm:text-[11px] text-emerald-600/80 dark:text-emerald-400/80 mt-1 pl-5">
                                    Resolved on{' '}
                                    {new Date(
                                        ticket.resolved_at,
                                    ).toLocaleString()}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Assigned Staff */}
                    {ticket.assigned_staff && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                            <UserCheck className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                            <span className="truncate">
                                Technician:{' '}
                                <strong className="text-slate-900 dark:text-white font-semibold">
                                    {ticket.assigned_staff.first_name}{' '}
                                    {ticket.assigned_staff.last_name}
                                </strong>{' '}
                                <span className="text-slate-400">
                                    ({ticket.assigned_staff.position || 'Staff'})
                                </span>
                            </span>
                        </div>
                    )}
                </div>

                {/* Photo Attachment Thumbnail */}
                {ticket.photo_url && (
                    <div className="shrink-0">
                        <div
                            className="relative group cursor-pointer rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 w-full sm:w-36 h-28 sm:h-24 bg-slate-100 dark:bg-slate-900 shadow-2xs"
                            onClick={() => onPreviewPhoto(ticket.photo_url || '')}
                        >
                            <img
                                src={ticket.photo_url}
                                alt="Incident proof"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1 text-xs font-semibold">
                                <Eye className="h-4 w-4" /> View Photo
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
