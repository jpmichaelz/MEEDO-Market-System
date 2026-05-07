import {
    FileCheck,
    Hash,
    MapPin,
    PhilippinePeso,
    Phone,
    Store,
    User,
} from 'lucide-react';

import React from 'react';

import { Badge } from '@/components/ui/badge';

import type { RentalApplicationProps } from '../types';
import { ESTABLISHMENT_LABELS, STATUS_LABELS } from '../types';

interface VendorStallDetailsProps extends RentalApplicationProps {
    getStatusColor: (status: string) => string;
}

export function VendorStallDetails({
    application,
    getStatusColor,
}: VendorStallDetailsProps) {
    return (
        <div className="flex flex-col h-full overflow-y-auto pr-2 space-y-4 scroll-smooth scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 scrollbar-track-transparent">
            {/* Stall + Vendor Info */}
            <div className="grid grid-cols-3 gap-4 text-[11px]">
                {/* Stall Information */}
                <div className="space-y-3 col-span-1">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                        Stall Information
                    </div>

                    <DetailRow
                        label="Stall ID"
                        value={`#${application?.stall?.stall_id}`}
                        icon={<Hash size={13} />}
                    />
                    <DetailRow
                        label="Stall Number"
                        value={application?.stall?.stall_number || 'N/A'}
                        icon={<Store size={13} />}
                    />
                    <DetailRow
                        label="Establishment"
                        value={
                            ESTABLISHMENT_LABELS[
                                application?.stall?.establishment || ''
                            ]
                        }
                        icon={<MapPin size={13} />}
                    />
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
                </div>

                {/* Vendor Information */}
                <div className="space-y-3 col-span-1">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                        Vendor Information
                    </div>

                    <DetailRow
                        label="Application ID"
                        value={`#${application?.application_id}`}
                        icon={<Hash size={13} />}
                    />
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
                        value={application?.vendor?.contact_number || '—'}
                        icon={<Phone size={13} />}
                    />
                </div>

                {/* Application Status */}
                <div className="space-y-3 col-span-1">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                        Application Status
                    </div>

                    <div
                        className={`p-4 rounded-lg border ${
                            application?.application_status === 'approved'
                                ? 'bg-green-100 border-green-300 dark:bg-green-950/30 dark:border-green-700'
                                : application?.application_status ===
                                    'under_review'
                                  ? 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900'
                                  : application?.application_status ===
                                      'rejected'
                                    ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                    : 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <FileCheck size={16} />
                                <span className="font-semibold text-sm">
                                    Status
                                </span>
                            </div>

                            <Badge
                                variant="outline"
                                className={`text-xs px-2 py-0.5 font-bold uppercase ${getStatusColor(
                                    application?.application_status ||
                                        'pending',
                                )}`}
                            >
                                {
                                    STATUS_LABELS[
                                        application?.application_status ||
                                            'pending'
                                    ]
                                }
                            </Badge>
                        </div>
                    </div>

                    <DetailRow
                        label="Submitted By"
                        value={`${application?.vendor?.first_name || ''} ${application?.vendor?.last_name || ''}`}
                        icon={<User size={13} />}
                    />
                    <DetailRow
                        label="Submitted Date"
                        value={
                            application?.submitted_at
                                ? new Date(
                                      application.submitted_at,
                                  ).toLocaleDateString()
                                : '—'
                        }
                        icon={<FileCheck size={13} />}
                    />

                    {application?.reviewed_at && (
                        <>
                            <DetailRow
                                label="Reviewed By"
                                value={`ID #${application.reviewed_by}`}
                                icon={<Hash size={13} />}
                            />
                            <DetailRow
                                label="Reviewed Date"
                                value={new Date(
                                    application.reviewed_at,
                                ).toLocaleDateString()}
                                icon={<FileCheck size={13} />}
                            />
                        </>
                    )}

                    {application?.rejection_reason && (
                        <DetailRow
                            label="Rejection Reason"
                            value={application.rejection_reason}
                            icon={<FileCheck size={13} />}
                        />
                    )}

                    {/* Notes Handling */}
                    {application?.notes &&
                        (() => {
                            try {
                                JSON.parse(application.notes);
                                return null;
                            } catch {
                                return (
                                    <DetailRow
                                        label="Notes"
                                        value={application.notes}
                                        icon={<FileCheck size={13} />}
                                    />
                                );
                            }
                        })()}
                </div>
            </div>
        </div>
    );
}

function DetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value?: string;
    icon: React.ReactNode;
}) {
    if (!label) return <div />;

    return (
        <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-3 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-[14px] font-medium text-slate-800 dark:text-slate-200 leading-tight truncate">
                {value || '—'}
            </div>
        </div>
    );
}
