import {
    Calendar,
    FileCheck,
    Hash,
    Layers,
    MapPin,
    PhilippinePeso,
    Phone,
    Store,
    User,
} from 'lucide-react';

import type { RentalApplicationProps } from '../types';
import { ESTABLISHMENT_LABELS } from '../types';
import { ApplicationStatusCard, Field, SectionLabel } from './DetailFields';

export function VendorStallDetails({ application }: RentalApplicationProps) {
    const fullName = [
        application?.vendor?.first_name ?? '',
        application?.vendor?.last_name ?? '',
    ]
        .filter(Boolean)
        .join(' ');

    const establishment = application?.stall?.establishment;
    const isPublicMarket =
        establishment === 'public_market' ||
        establishment === 'Public Market';
    const sectionName =
        application?.stall?.section ||
        application?.stall?.section_name;

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            {/* ── Top Priority: Application Status & Action Clearance ── */}
            <ApplicationStatusCard
                status={application?.application_status}
                reviewedAt={application?.reviewed_at}
                reviewedBy={application?.reviewed_by}
                rejectionReason={application?.rejection_reason}
                notes={application?.notes}
                stallBlocked={application?.stall_blocked}
                stallBlockedReason={application?.stall_blocked_reason}
                stallNumber={application?.stall?.stall_number}
                hasConflict={Boolean(
                    application?.has_conflict ||
                        application?.scheduled_raffle_at,
                )}
            />

            <SectionLabel>Stall Information</SectionLabel>

            <Field
                icon={<Hash size={11} />}
                label="Stall ID"
                value={
                    application?.stall?.stall_id
                        ? `#${application.stall.stall_id}`
                        : undefined
                }
            />
            <Field
                icon={<Store size={11} />}
                label="Stall Number"
                value={application?.stall?.stall_number}
            />
            <Field
                icon={<MapPin size={11} />}
                label="Establishment"
                value={
                    establishment
                        ? ESTABLISHMENT_LABELS[establishment] || establishment
                        : undefined
                }
            />
            {(isPublicMarket || sectionName) && (
                <Field
                    icon={<Layers size={11} />}
                    label="Section"
                    value={sectionName || 'N/A'}
                />
            )}
            <Field
                icon={<PhilippinePeso size={11} />}
                label="Rental Rate"
                value={
                    application?.stall?.rental_rate
                        ? `₱${Number(application.stall.rental_rate).toLocaleString()}`
                        : undefined
                }
            />
            <Field
                icon={<Store size={11} />}
                label="Stall Status"
                value={application?.stall?.status}
            />

            <SectionLabel>Vendor Information</SectionLabel>

            <Field
                icon={<Hash size={11} />}
                label="Application ID"
                value={
                    application?.application_id
                        ? `#${application.application_id}`
                        : undefined
                }
            />
            <Field
                icon={<Hash size={11} />}
                label="Vendor ID"
                value={
                    application?.vendor?.vendor_id
                        ? `#${application.vendor.vendor_id}`
                        : undefined
                }
            />
            <Field
                icon={<User size={11} />}
                label="Full Name"
                value={fullName}
            />
            <Field
                icon={<Phone size={11} />}
                label="Contact Number"
                value={application?.vendor?.contact_number}
            />

            <SectionLabel>Submission Details</SectionLabel>

            <Field
                icon={<User size={11} />}
                label="Submitted By"
                value={fullName}
            />
            <Field
                icon={<Calendar size={11} />}
                label="Submitted Date"
                value={
                    application?.submitted_at
                        ? new Date(application.submitted_at).toLocaleDateString(
                              'en-US',
                              {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric',
                              },
                          )
                        : undefined
                }
            />
            {application?.reviewed_at && (
                <>
                    <Field
                        icon={<Hash size={11} />}
                        label="Reviewed By"
                        value={
                            application.reviewed_by
                                ? `ID #${application.reviewed_by}`
                                : undefined
                        }
                    />
                    <Field
                        icon={<FileCheck size={11} />}
                        label="Reviewed Date"
                        value={new Date(
                            application.reviewed_at,
                        ).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                        })}
                    />
                </>
            )}
        </div>
    );
}
