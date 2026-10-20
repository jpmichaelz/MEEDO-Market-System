import {
    AlertCircle,
    Calendar,
    Eye,
    FileText,
    MapPin,
    MessageSquareText,
    Trash2,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    getApplicationStatusCardClasses,
    getApplicationStatusRowClasses,
} from '@/consts/color';

import type { RentalApplicationTableProps } from '../types';

export default function RentalApplicationTable({
    applications,
    searchTerm,
    statusFilter,
    onViewDetails,
    getStatusBadge,
    onToggleApproval,
    showApprovalToggle = false,
    onDeleteApplication,
}: RentalApplicationTableProps) {
    // Payment status badge styling
    const getPaymentStatusBadge = (paymentStatus?: string) => {
        if (!paymentStatus) return null;

        const isFull = paymentStatus === 'full_pay';

        return (
            <Badge
                variant="outline"
                className={`inline-flex items-center gap-1 font-bold text-[10px] px-2 py-0.5 rounded-full border shadow-2xs ${
                    isFull
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700'
                        : 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700'
                }`}
            >
                <span
                    className={`w-1.5 h-1.5 rounded-full ${
                        isFull ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                    }`}
                />
                <span>{isFull ? 'Full Pay' : 'Partial Pay'}</span>
            </Badge>
        );
    };

    // Clean, high-contrast mobile corner status badge (clear, not too stylish)
    const getMobileCornerBadge = (
        status: string,
        reason?: string | null,
        scheduledRaffleAt?: string | null,
    ) => {
        if (scheduledRaffleAt) {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l bg-purple-100 text-purple-950 border-purple-300 dark:bg-purple-950/90 dark:text-purple-200 dark:border-purple-800">
                    Raffle Scheduled
                </span>
            );
        }

        const s = (status || 'pending').toLowerCase();
        const reasonLower = (reason || '').toLowerCase();
        const isRaffleLost =
            s === 'cancelled' && reasonLower.includes('raffle');
        const isUnselected =
            s === 'cancelled' &&
            (reasonLower.includes('another applicant was selected') ||
                reasonLower.includes('not selected'));
        const isRevoked =
            s === 'cancelled' &&
            !isUnselected &&
            !isRaffleLost &&
            Boolean(reason);

        const config = {
            approved: {
                classes:
                    'bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-950/90 dark:text-emerald-200 dark:border-emerald-800',
                label: 'Approved',
            },
            rejected: {
                classes:
                    'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/90 dark:text-rose-200 dark:border-rose-800',
                label: 'Rejected',
            },
            under_review: {
                classes:
                    'bg-blue-100 text-blue-950 border-blue-300 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-800',
                label: 'Under Review',
            },
            cancelled: {
                classes: isRevoked
                    ? 'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/90 dark:text-rose-200 dark:border-rose-800'
                    : isRaffleLost
                      ? 'bg-purple-100 text-purple-950 border-purple-300 dark:bg-purple-950/90 dark:text-purple-200 dark:border-purple-800'
                      : 'bg-slate-100 text-slate-900 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
                label: isRaffleLost
                    ? 'Lost Raffle'
                    : isUnselected
                      ? 'Unselected'
                      : isRevoked
                        ? 'Revoked'
                        : 'Cancelled',
            },
            pending: {
                classes:
                    'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800',
                label: 'Pending',
            },
        }[s] || {
            classes:
                'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800',
            label: 'Pending',
        };

        return (
            <span
                className={`inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs ${config.classes}`}
            >
                {config.label}
            </span>
        );
    };

    return (
        <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                <Table className="w-full table-fixed">
                    <TableHeader className="bg-slate-50 dark:bg-slate-900">
                        <TableRow className="border-b border-slate-200 dark:border-slate-800 hover:bg-transparent">
                            <TableHead className="w-[140px] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Application #
                            </TableHead>

                            <TableHead className="w-[200px] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Stall Details
                            </TableHead>

                            <TableHead className="w-[120px] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Date
                            </TableHead>

                            <TableHead className="w-[110px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Status
                            </TableHead>

                            <TableHead className="w-[130px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Rent
                            </TableHead>

                            {showApprovalToggle && (
                                <TableHead className="w-[100px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                    Approve
                                </TableHead>
                            )}

                            <TableHead className="w-[100px] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {applications.map((application) => (
                            <TableRow
                                key={application.id}
                                className={`border-b border-slate-100 dark:border-slate-800 transition-colors ${getApplicationStatusRowClasses(
                                    application.status,
                                )}`}
                            >
                                {/* APPLICATION NUMBER */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                                        #{application.applicationNumber}
                                    </span>
                                </TableCell>

                                {/* STALL DETAILS */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <div className="space-y-0.5">
                                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                                            {application.stallNumber}
                                        </h3>

                                        <div className="flex items-center gap-1 text-xs text-slate-500">
                                            <MapPin className="h-3 w-3" />
                                            <span>
                                                {application.stallLocation}
                                            </span>
                                        </div>

                                        {application.scheduled_raffle_at && (
                                            <div className="mt-1.5 text-[10px] leading-snug text-purple-700 dark:text-purple-300 font-semibold bg-purple-50/50 dark:bg-purple-950/20 px-2 py-1 rounded border border-purple-100 dark:border-purple-900/40">
                                                A digital raffle for Stall #
                                                {application.stallNumber} is
                                                scheduled on{' '}
                                                {new Date(
                                                    application.scheduled_raffle_at,
                                                ).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                })}{' '}
                                                at{' '}
                                                {new Date(
                                                    application.scheduled_raffle_at,
                                                ).toLocaleTimeString('en-US', {
                                                    hour: 'numeric',
                                                    minute: '2-digit',
                                                })}
                                                .
                                            </div>
                                        )}

                                        {application.rejection_reason &&
                                            (application.status ===
                                                'rejected' ||
                                                application.status ===
                                                    'cancelled') && (
                                                <div className="mt-1">
                                                    {(() => {
                                                        const reasonLower = (
                                                            application.rejection_reason ||
                                                            ''
                                                        ).toLowerCase();
                                                        const isUnselected =
                                                            reasonLower.includes(
                                                                'another applicant was selected',
                                                            ) ||
                                                            reasonLower.includes(
                                                                'not selected',
                                                            );
                                                        const isRaffle =
                                                            reasonLower.includes(
                                                                'raffle',
                                                            );
                                                        const isRevoked =
                                                            application.status ===
                                                                'cancelled' &&
                                                            !isUnselected &&
                                                            !isRaffle;

                                                        const buttonLabel =
                                                            isRaffle
                                                                ? 'Raffle Result'
                                                                : isUnselected
                                                                  ? 'Selection Outcome'
                                                                  : isRevoked
                                                                    ? 'View Revocation'
                                                                    : 'View Reason';

                                                        const dialogTitle =
                                                            isRaffle
                                                                ? 'Raffle Draw Outcome'
                                                                : isUnselected
                                                                  ? 'Stall Selection Outcome'
                                                                  : isRevoked
                                                                    ? 'Reason for Revocation'
                                                                    : 'Reason for Rejection';

                                                        return (
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger
                                                                    asChild
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/90 dark:border-rose-900/60 transition-all duration-150 shadow-2xs hover:shadow-xs cursor-pointer group"
                                                                    >
                                                                        <MessageSquareText className="w-3 h-3 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform shrink-0" />
                                                                        <span>
                                                                            {
                                                                                buttonLabel
                                                                            }
                                                                        </span>
                                                                    </button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent
                                                                    align="start"
                                                                    side="top"
                                                                    sideOffset={
                                                                        6
                                                                    }
                                                                    className="w-72 sm:w-80 p-3.5 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xl rounded-xl z-50 text-slate-800 dark:text-slate-100"
                                                                >
                                                                    <div className="flex items-start gap-2.5">
                                                                        <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                                                                            <AlertCircle className="w-4 h-4" />
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200 leading-tight">
                                                                                {
                                                                                    dialogTitle
                                                                                }
                                                                            </h4>
                                                                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                                                                {
                                                                                    application.rejection_reason
                                                                                }
                                                                            </p>
                                                                            <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-300 font-mono font-medium">
                                                                                Application
                                                                                #
                                                                                {
                                                                                    application.applicationNumber
                                                                                }{' '}
                                                                                •
                                                                                Stall
                                                                                #
                                                                                {
                                                                                    application.stallNumber
                                                                                }
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        );
                                                    })()}
                                                </div>
                                            )}
                                    </div>
                                </TableCell>

                                {/* DATE */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-mono font-medium">
                                        <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                                        <span>
                                            {application.applicationDate}
                                        </span>
                                    </div>
                                </TableCell>

                                {/* STATUS */}
                                <TableCell className="px-3 py-3 text-center align-middle">
                                    {application.scheduled_raffle_at ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900/60">
                                            Raffle Scheduled
                                        </span>
                                    ) : (
                                        getStatusBadge(
                                            application.status,
                                            application.rejection_reason,
                                        )
                                    )}
                                </TableCell>

                                {/* RENT */}
                                <TableCell className="px-3 py-3 text-center align-middle">
                                    <span className="text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-white">
                                        ₱
                                        {application.monthlyRent.toLocaleString()}
                                    </span>
                                </TableCell>

                                {/* TOGGLE */}
                                {showApprovalToggle && (
                                    <TableCell className="px-3 py-3 text-center align-middle">
                                        <div className="flex justify-center">
                                            <Switch
                                                aria-label={`Toggle approval status for application #${application.applicationNumber || application.id}`}
                                                checked={
                                                    application.status ===
                                                    'approved'
                                                }
                                                onCheckedChange={(
                                                    checked: boolean,
                                                ) =>
                                                    onToggleApproval?.(
                                                        application,
                                                        checked,
                                                    )
                                                }
                                                className="data-[state=checked]:bg-emerald-500 scale-75"
                                            />
                                        </div>
                                    </TableCell>
                                )}

                                {/* ACTIONS */}
                                <TableCell className="px-3 py-3 align-middle">
                                    <div className="flex items-center justify-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`View details for application ${application.applicationNumber || application.id}`}
                                            title="View Application Details"
                                            className="h-7 w-7 rounded-full text-blue-600 hover:bg-blue-100 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-900 dark:hover:text-blue-300"
                                            onClick={() =>
                                                onViewDetails(application)
                                            }
                                        >
                                            <Eye className="h-3 w-3" />
                                        </Button>

                                        {onDeleteApplication && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Cancel application ${application.applicationNumber || application.id}`}
                                                title="Cancel Application"
                                                className="h-7 w-7 rounded-full text-red-600 hover:bg-red-100 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900 dark:hover:text-red-300"
                                                onClick={() =>
                                                    onDeleteApplication(
                                                        application,
                                                    )
                                                }
                                            >
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        )}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card View (<1024px) */}
            <div className="lg:hidden space-y-3.5">
                {applications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 p-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/80 dark:border-slate-800">
                        <div className="bg-blue-100 dark:bg-blue-950 p-3.5 rounded-xl text-blue-600 dark:text-blue-400 mb-2.5">
                            <FileText className="h-6 w-6" />
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            No applications found
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-0.5">
                            {searchTerm || statusFilter !== 'all'
                                ? 'Try adjusting your filters'
                                : "You haven't submitted any rental applications yet."}
                        </p>
                    </div>
                ) : (
                    applications.map((application) => (
                        <div
                            key={application.id}
                            className={`relative rounded-xl p-4 pt-4.5 space-y-3 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] transition-colors overflow-hidden ${getApplicationStatusCardClasses(
                                application.status,
                            )}`}
                        >
                            {/* Status Badge sticking to Top-Right Corner */}
                            <div className="absolute top-0 right-0 z-10">
                                {getMobileCornerBadge(
                                    application.status,
                                    application.rejection_reason,
                                    application.scheduled_raffle_at,
                                )}
                            </div>

                            {/* Header with Stall Details & Sub-badges */}
                            <div className="pr-24 min-w-0 space-y-1">
                                <h3 className="font-black text-base text-slate-900 dark:text-white tracking-tight truncate">
                                    Stall {application.stallNumber}
                                </h3>
                                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate">
                                        {application.stallLocation}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                        #{application.applicationNumber}
                                    </span>
                                    {getPaymentStatusBadge(
                                        application.paymentStatus,
                                    )}
                                </div>
                            </div>

                            {application.scheduled_raffle_at && (
                                <div className="p-2.5 rounded-lg bg-purple-50/55 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 text-[11px] leading-relaxed text-purple-700 dark:text-purple-300 font-semibold">
                                    A digital raffle for Stall #
                                    {application.stallNumber} is scheduled on{' '}
                                    {new Date(
                                        application.scheduled_raffle_at,
                                    ).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}{' '}
                                    at{' '}
                                    {new Date(
                                        application.scheduled_raffle_at,
                                    ).toLocaleTimeString('en-US', {
                                        hour: 'numeric',
                                        minute: '2-digit',
                                    })}
                                    .
                                </div>
                            )}

                            {application.rejection_reason &&
                                (application.status === 'rejected' ||
                                    application.status === 'cancelled') && (
                                    <div>
                                        {(() => {
                                            const reasonLower = (
                                                application.rejection_reason ||
                                                ''
                                            ).toLowerCase();
                                            const isUnselected =
                                                reasonLower.includes(
                                                    'another applicant was selected',
                                                ) ||
                                                reasonLower.includes(
                                                    'not selected',
                                                );
                                            const isRaffle =
                                                reasonLower.includes('raffle');
                                            const isRevoked =
                                                application.status ===
                                                    'cancelled' &&
                                                !isUnselected &&
                                                !isRaffle;

                                            const buttonLabel = isRaffle
                                                ? 'Raffle Result'
                                                : isUnselected
                                                  ? 'Selection Outcome'
                                                  : isRevoked
                                                    ? 'View Revocation'
                                                    : 'View Reason';

                                            const dialogTitle = isRaffle
                                                ? 'Raffle Draw Outcome'
                                                : isUnselected
                                                  ? 'Stall Selection Outcome'
                                                  : isRevoked
                                                    ? 'Reason for Revocation'
                                                    : 'Reason for Rejection';

                                            return (
                                                <div className="mb-2.5">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            <button
                                                                type="button"
                                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/90 dark:border-rose-900/60 transition-all shadow-2xs hover:shadow-xs cursor-pointer group"
                                                            >
                                                                <MessageSquareText className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform shrink-0" />
                                                                <span>
                                                                    {
                                                                        buttonLabel
                                                                    }
                                                                </span>
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent
                                                            align="start"
                                                            side="top"
                                                            sideOffset={6}
                                                            className="w-72 sm:w-80 p-3.5 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xl rounded-xl z-50 text-slate-800 dark:text-slate-100"
                                                        >
                                                            <div className="flex items-start gap-2.5">
                                                                <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                                                                    <AlertCircle className="w-4 h-4" />
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200 leading-tight">
                                                                        {
                                                                            dialogTitle
                                                                        }
                                                                    </h4>
                                                                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                                                        {
                                                                            application.rejection_reason
                                                                        }
                                                                    </p>
                                                                    <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-300 font-mono font-medium">
                                                                        Application
                                                                        #
                                                                        {
                                                                            application.applicationNumber
                                                                        }{' '}
                                                                        • Stall
                                                                        #
                                                                        {
                                                                            application.stallNumber
                                                                        }
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}

                            {/* Integrated Rate & Submission Date Strip */}
                            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs">
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                                        Rent
                                    </span>
                                    <span className="font-mono font-black text-emerald-700 dark:text-emerald-300 text-sm sm:text-base">
                                        ₱
                                        {application.monthlyRent.toLocaleString()}
                                    </span>
                                    <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                                        /mo
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                                    <Calendar className="h-3 w-3 text-slate-600 dark:text-slate-300 shrink-0" />
                                    <span>{application.applicationDate}</span>
                                </div>
                            </div>

                            {/* Actions Toolbar */}
                            <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
                                <div className="flex items-center gap-2 w-full">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="flex-1 h-9 px-3 text-xs font-semibold rounded-xl bg-blue-50/80 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/60 text-blue-700 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200 border-blue-200 hover:border-blue-300 dark:border-blue-900/60 dark:hover:border-blue-800 gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all justify-center"
                                        onClick={() =>
                                            onViewDetails(application)
                                        }
                                    >
                                        <Eye className="h-3.5 w-3.5 shrink-0" />
                                        <span>View</span>
                                    </Button>

                                    {onDeleteApplication && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="flex-1 h-9 px-3 text-xs font-semibold rounded-xl bg-rose-50/80 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 hover:text-rose-800 dark:text-rose-300 dark:hover:text-rose-200 border-rose-200 hover:border-rose-300 dark:border-rose-900/60 dark:hover:border-rose-800 gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all justify-center"
                                            onClick={() =>
                                                onDeleteApplication(application)
                                            }
                                        >
                                            <Trash2 className="h-3.5 w-3.5 shrink-0" />
                                            <span>Delete</span>
                                        </Button>
                                    )}

                                    {showApprovalToggle && (
                                        <div className="flex items-center gap-1.5 pl-1 shrink-0">
                                            <Switch
                                                aria-label={`Toggle approval status for application #${application.applicationNumber || application.id}`}
                                                checked={
                                                    application.status ===
                                                    'approved'
                                                }
                                                onCheckedChange={(
                                                    checked: boolean,
                                                ) =>
                                                    onToggleApproval?.(
                                                        application,
                                                        checked,
                                                    )
                                                }
                                                className="data-[state=checked]:bg-emerald-500 scale-75"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </>
    );
}
