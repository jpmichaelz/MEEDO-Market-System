import {
    ChevronLeft,
    FileCheck,
    Hash,
    Layers,
    MapPin,
    PhilippinePeso,
    Store,
    User,
} from 'lucide-react';

import { DetailRow } from '@/components/DetailRow';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

import type { RentalApplication } from '../types';
import { ESTABLISHMENT_LABELS, STATUS_LABELS } from '../types';

interface VendorStallDetailsPageProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
    onPrevious: () => void;
}

export function VendorStallDetailsPage({
    open,
    onOpenChange,
    application,
    onPrevious,
}: VendorStallDetailsPageProps) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900';
            case 'under_review':
                return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900';
            case 'rejected':
                return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900';
            case 'cancelled':
                return 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-900/60 dark:text-slate-400 dark:border-slate-800';
            default:
                return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900';
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="!w-[70vw] !max-w-[1600px] !h-[95vh] p-0 overflow-hidden border-none shadow-2xl bg-white dark:bg-slate-950 flex flex-col">
                {/* Header */}
                <DialogHeader className="px-4 py-2 bg-gradient-to-r from-slate-300 to-slate-200 dark:from-slate-900 dark:to-slate-800 border-b border-slate-200 dark:border-slate-700 flex-shrink-0 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 bg-blue-500 rounded-lg flex items-center justify-center">
                            <Store size={14} className="text-white" />
                        </div>
                        <div className="flex items-center gap-3">
                            <DialogTitle className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                                Stall Details
                            </DialogTitle>
                            <div className="flex items-center gap-2 text-[9px] text-slate-500">
                                <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                    {application?.stall?.stall_number}
                                </span>
                                <span className="font-mono bg-slate-100 dark:bg-slate-700/60 px-1.5 py-0.5 rounded">
                                    {application?.vendor.first_name}{' '}
                                    {application?.vendor.last_name}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                        <span className="font-medium">
                            Stall Information & Rental Status
                        </span>
                    </div>
                </DialogHeader>

                {/* Main content */}
                <div className="flex-1 overflow-hidden bg-slate-50/40 dark:bg-transparent p-2">
                    <div className="h-full flex flex-col overflow-y-auto scroll-smooth scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
                        {/* Stall Information Section */}
                        <div className="mb-4">
                            <div className="flex items-center gap-2 mb-3 px-1">
                                <Store size={15} className="text-blue-500" />
                                <h2 className="text-sm font-bold uppercase tracking-wide">
                                    Stall Information
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                                <DetailRow
                                    label="Stall ID"
                                    value={`#${application?.stall?.stall_id}`}
                                    icon={<Hash size={13} />}
                                />
                                <DetailRow
                                    label="Stall Number"
                                    value={
                                        application?.stall?.stall_number ||
                                        'N/A'
                                    }
                                    icon={<Store size={13} />}
                                />
                                <DetailRow
                                    label="Establishment"
                                    value={
                                        ESTABLISHMENT_LABELS[
                                        application?.stall?.establishment ||
                                        ''
                                        ] || application?.stall?.establishment
                                    }
                                    icon={<MapPin size={13} />}
                                />
                                {(application?.stall?.establishment === 'public_market' ||
                                    application?.stall?.establishment === 'Public Market' ||
                                    application?.stall?.section ||
                                    application?.stall?.section_name) && (
                                    <DetailRow
                                        label="Section"
                                        value={
                                            application?.stall?.section ||
                                            application?.stall?.section_name ||
                                            'N/A'
                                        }
                                        icon={<Layers size={13} />}
                                    />
                                )}
                                <DetailRow
                                    label="Rental Rate"
                                    value={
                                        application?.stall?.rental_rate
                                            ? `₱${Number(application.stall.rental_rate).toLocaleString()}`
                                            : '—'
                                    }
                                    icon={<PhilippinePeso size={13} />}
                                />
                                <DetailRow
                                    label="Stall Status"
                                    value={application?.stall?.status || 'N/A'}
                                    icon={<Store size={13} />}
                                />
                                <DetailRow
                                    label="Application ID"
                                    value={`#${application?.application_id}`}
                                    icon={<Hash size={13} />}
                                />
                            </div>
                        </div>

                        {/* Rental Status Block */}
                        <div className="mb-4">
                            <div
                                className={`p-3 rounded-lg border ${application?.application_status ===
                                    'approved'
                                    ? 'bg-green-100 border-green-300 dark:bg-green-950/30 dark:border-green-700'
                                    : application?.application_status ===
                                        'under_review'
                                        ? 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900'
                                        : application?.application_status ===
                                            'rejected'
                                            ? 'bg-red-50/70 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                            : 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <FileCheck size={18} />
                                        <span className="font-semibold text-sm">
                                            Rental Application Status
                                        </span>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={`text-xs px-2.5 py-0.5 font-bold uppercase ${getStatusColor(application?.application_status || 'pending')}`}
                                    >
                                        {
                                            STATUS_LABELS[
                                            application?.application_status ||
                                            'pending'
                                            ]
                                        }
                                    </Badge>
                                </div>

                                <div className="mt-2.5 pt-2.5 border-t text-[10px] grid grid-cols-2 gap-2">
                                    <div>
                                        Submitted by:{' '}
                                        <span className="font-medium">
                                            {application?.vendor.first_name}{' '}
                                            {application?.vendor.last_name}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        Date:{' '}
                                        <span className="font-medium">
                                            {application?.submitted_at
                                                ? new Date(
                                                    application.submitted_at,
                                                ).toLocaleDateString()
                                                : '—'}
                                        </span>
                                    </div>
                                </div>

                                {application?.reviewed_at && (
                                    <div className="mt-2.5 pt-2.5 border-t text-[10px] grid grid-cols-2 gap-2">
                                        <div>
                                            Reviewed by:{' '}
                                            <span className="font-medium">
                                                ID #{application.reviewed_by}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            Date:{' '}
                                            <span className="font-medium">
                                                {new Date(
                                                    application.reviewed_at,
                                                ).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {application?.rejection_reason && (
                                    <div className="mt-2.5 pt-2 border-t">
                                        <div className="text-[10px] font-semibold text-rose-700 dark:text-rose-400 mb-1">
                                            {application.rejection_reason
                                                .toLowerCase()
                                                .includes('raffle')
                                                ? 'Raffle Selection Outcome'
                                                : 'Rejection / Cancellation Reason'}
                                        </div>
                                        <p className="text-[11px] bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200 p-2 rounded-lg border border-rose-200/70 dark:border-rose-900/50">
                                            {application.rejection_reason}
                                        </p>
                                    </div>
                                )}

                                {application?.notes && (
                                    <div className="mt-2.5 pt-2 border-t">
                                        <div className="text-[10px] font-medium mb-1">
                                            Notes
                                        </div>
                                        <p className="text-[11px] bg-slate-50/50 p-2 rounded border">
                                            {application.notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Vendor Information Section */}
                        <div>
                            <div className="flex items-center gap-2 mb-3 px-1">
                                <User size={15} className="text-blue-500" />
                                <h2 className="text-sm font-bold uppercase tracking-wide">
                                    Vendor Information
                                </h2>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-[11px]">
                                <DetailRow
                                    label="Vendor ID"
                                    value={`#${application?.vendor?.vendor_id}`}
                                    icon={<Hash size={13} />}
                                />
                                <DetailRow
                                    label="Full Name"
                                    value={`${application?.vendor?.first_name || ''} ${application?.vendor?.last_name || ''}`}
                                    icon={<User size={13} />}
                                />
                                <DetailRow
                                    label="Contact Number"
                                    value={
                                        application?.vendor?.contact_number ||
                                        '—'
                                    }
                                    icon={<User size={13} />}
                                />
                            </div>
                        </div>

                        {/* Navigation Button */}
                        <div className="mt-6 flex justify-start">
                            <Button
                                onClick={onPrevious}
                                className="flex items-center gap-2"
                                variant="outline"
                            >
                                <ChevronLeft size={16} />
                                Back to Vendor Details
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
