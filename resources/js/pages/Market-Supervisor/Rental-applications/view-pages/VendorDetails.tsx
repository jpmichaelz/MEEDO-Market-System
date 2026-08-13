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

import type { RentalApplicationProps } from '../types';
import { STATUS_LABELS } from '../types';
import { ApplicationStatusCard, Field, SectionLabel } from './DetailFields';

export function VendorDetails({ application }: RentalApplicationProps) {
    const fullName = [
        application?.vendor?.first_name ?? '',
        application?.vendor?.last_name ?? '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
            <SectionLabel>Application Details</SectionLabel>

            <Field
                icon={<Hash size={11} />}
                label="Application ID"
                value={
                    application?.application_id
                        ? `#${application.application_id}`
                        : undefined
                }
                colSpan="col-span-2 sm:col-span-1"
            />
            <Field
                icon={<FileCheck size={11} />}
                label="Application Status"
                value={
                    STATUS_LABELS[application?.application_status || 'pending']
                }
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

            <SectionLabel>Vendor Information</SectionLabel>

            <Field
                icon={<User size={11} />}
                label="Full Name"
                value={fullName}
                colSpan="col-span-2 sm:col-span-1"
            />
            <Field
                icon={<Mail size={11} />}
                label="Email Address"
                value={application?.vendor?.email}
            />
            <Field
                icon={<Phone size={11} />}
                label="Contact Number"
                value={application?.vendor?.contact_number}
            />
            <Field
                icon={<MapPin size={11} />}
                label="Home Address"
                value={
                    application?.vendor?.address ||
                    application?.vendor?.residence
                }
                colSpan="col-span-2 sm:col-span-2"
            />
            <Field
                icon={<User size={11} />}
                label="Account Status"
                value={application?.vendor?.account_status}
            />

            <SectionLabel>Stall Reference</SectionLabel>

            <Field
                icon={<Store size={11} />}
                label="Stall Number"
                value={application?.stall?.stall_number}
            />

            <SectionLabel>Application Status</SectionLabel>

            <ApplicationStatusCard
                status={application?.application_status}
                reviewedAt={application?.reviewed_at}
                reviewedBy={application?.reviewed_by}
                rejectionReason={application?.rejection_reason}
                notes={application?.notes}
            />
        </div>
    );
}
