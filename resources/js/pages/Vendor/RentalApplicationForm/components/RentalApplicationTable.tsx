import { Calendar, Eye, FileText, MapPin, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

    return (
        <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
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
                                        getStatusBadge(application.status)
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
                            className={`rounded-xl p-4 space-y-3 shadow-2xs transition-colors ${getApplicationStatusCardClasses(
                                application.status,
                            )}`}
                        >
                            {/* Header with Application Number and Status */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                                        <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                                            #{application.applicationNumber}
                                        </span>
                                        {getPaymentStatusBadge(
                                            application.paymentStatus,
                                        )}
                                    </div>
                                    <div className="font-bold text-base text-slate-900 dark:text-white truncate">
                                        Stall {application.stallNumber}
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                        <span className="truncate">
                                            {application.stallLocation}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1.5 shrink-0">
                                    {application.scheduled_raffle_at ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-900/60">
                                            Raffle Scheduled
                                        </span>
                                    ) : (
                                        getStatusBadge(application.status)
                                    )}
                                    <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center gap-1">
                                        <Calendar className="h-3 w-3 text-slate-400" />
                                        {application.applicationDate}
                                    </div>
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

                            {/* Rent & Details Grid - Klaro Emerald Green Theme */}
                            <div className="p-2.5 sm:p-3 rounded-lg bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300/80 dark:border-emerald-800/60 flex items-center justify-between">
                                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                                    Monthly Rate
                                </span>
                                <span className="font-mono font-bold text-emerald-950 dark:text-emerald-100 text-sm sm:text-base">
                                    ₱{application.monthlyRent.toLocaleString()}
                                </span>
                            </div>

                            {/* Actions Toolbar */}
                            <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
                                <span className="text-[11px] font-mono text-slate-400">
                                    ID: #{application.id}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 px-2.5 text-xs text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50 hover:bg-blue-50 dark:hover:bg-blue-950/40 gap-1 font-medium cursor-pointer"
                                        onClick={() =>
                                            onViewDetails(application)
                                        }
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        <span>View</span>
                                    </Button>

                                    {onDeleteApplication && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 px-2.5 text-xs text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/40 gap-1 font-medium cursor-pointer"
                                            onClick={() =>
                                                onDeleteApplication(application)
                                            }
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            <span>Delete</span>
                                        </Button>
                                    )}

                                    {showApprovalToggle && (
                                        <Switch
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
