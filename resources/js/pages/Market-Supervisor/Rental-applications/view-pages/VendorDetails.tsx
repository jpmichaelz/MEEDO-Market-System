import {
    Calendar,
    FileCheck,
    Hash,
    Mail,
    MapPin,
    Phone,
    Store,
    User,
} from 'lucide-react';

import React from 'react';

import { Badge } from '@/components/ui/badge';

import type { RentalApplicationProps } from '../types';
import { STATUS_LABELS } from '../types';

interface VendorDetailsProps extends RentalApplicationProps {
    getStatusColor: (status: string) => string;
}

export function VendorDetails({
    application,
    getStatusColor,
}: VendorDetailsProps) {
    return (
        <div className="flex flex-col overflow-y-auto">
            {/* Single compact grid – no section headers */}
            <div className="grid grid-cols-3 gap-2 text-[11px]">
                <DetailRow
                    label="Application ID"
                    value={`#${application?.application_id}`}
                    icon={<Hash size={13} />}
                />
                <DetailRow
                    label="Application Status"
                    value={
                        STATUS_LABELS[
                            application?.application_status || 'pending'
                        ]
                    }
                    icon={<FileCheck size={13} />}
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
                    icon={<Calendar size={13} />}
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
                    label="Email"
                    value={application?.vendor?.email || '—'}
                    icon={<Mail size={13} />}
                />
                <DetailRow
                    label="Contact Number"
                    value={application?.vendor?.contact_number || '—'}
                    icon={<Phone size={13} />}
                />
                <DetailRow
                    label="Address"
                    value={application?.vendor?.address || '—'}
                    icon={<MapPin size={13} />}
                />
                <DetailRow
                    label="Approval Status"
                    value={application?.vendor?.approval_status || '—'}
                    icon={<FileCheck size={13} />}
                />
                <DetailRow
                    label="Account Status"
                    value={application?.vendor?.account_status || '—'}
                    icon={<User size={13} />}
                />
                <DetailRow
                    label="User ID"
                    value={`User-${application?.vendor?.user_id}`}
                    icon={<Hash size={13} />}
                />
                <DetailRow
                    label="Stall Number"
                    value={application?.stall?.stall_number || 'N/A'}
                    icon={<Store size={13} />}
                />
            </div>

            {/* Application Status Block */}
            <div className="mt-4">
                <div
                    className={`p-3 rounded-lg border ${
                        application?.application_status === 'approved'
                            ? 'bg-green-100 border-green-300 dark:bg-green-950/30 dark:border-green-700'
                            : application?.application_status === 'under_review'
                              ? 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900'
                              : application?.application_status === 'rejected'
                                ? 'bg-red-50/70 border-red-200 dark:bg-red-950/20 dark:border-red-800'
                                : 'bg-amber-50/70 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileCheck size={18} />
                            <span className="font-semibold text-sm">
                                Application Status
                            </span>
                        </div>
                        <Badge
                            variant="outline"
                            className={`text-xs px-2.5 py-0.5 font-bold uppercase ${getStatusColor(application?.application_status || 'pending')}`}
                        >
                            {
                                STATUS_LABELS[
                                    application?.application_status || 'pending'
                                ]
                            }
                        </Badge>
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
                            <div className="text-[10px] font-medium text-red-700 mb-1">
                                Rejection Reason
                            </div>
                            <p className="text-[11px] bg-red-50/50 p-2 rounded border">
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
    if (!label) return <div />; // placeholder for empty cells

    return (
        <div className="border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 p-3 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <div className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                {icon}
                {label}
            </div>
            <div className="text-[13px] font-medium text-slate-800 dark:text-slate-200 leading-tight truncate">
                {value || '—'}
            </div>
        </div>
    );
}
