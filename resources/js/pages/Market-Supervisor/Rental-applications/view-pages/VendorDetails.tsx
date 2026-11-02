import {
    Briefcase,
    Calendar,
    Coins,
    FileCheck,
    Hash,
    Heart,
    Mail,
    MapPin,
    Phone,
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

    const formatAnnualIncome = (income?: string | number | null) => {
        if (!income) return 'Not declared';
        const str = String(income).trim();
        if (str === 'below_200k') return 'Below ₱200,000';
        if (str === '200k_400k') return '₱200,000 - ₱400,000';
        if (str === 'above_400k') return '₱400,000 and Above';
        const num = Number(str.replace(/[^0-9.]/g, ''));
        if (!isNaN(num) && num > 0) {
            return `₱${num.toLocaleString('en-PH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`;
        }
        return str;
    };

    const birthdateFormatted = application?.vendor?.birthdate
        ? new Date(application.vendor.birthdate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;
    const ageText = application?.vendor?.age
        ? `(${application.vendor.age} yrs old)`
        : null;
    const birthdateDisplay =
        [birthdateFormatted, ageText].filter(Boolean).join(' ') || '—';

    const sexDisplay = application?.vendor?.sex
        ? application.vendor.sex.charAt(0).toUpperCase() +
          application.vendor.sex.slice(1)
        : '—';

    const civilStatusDisplay = application?.vendor?.civil_status
        ? application.vendor.civil_status.charAt(0).toUpperCase() +
          application.vendor.civil_status.slice(1)
        : '—';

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

            {/* ── Section 1: Application Tracking ── */}
            <SectionLabel>Application Record</SectionLabel>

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

            {/* ── Section 2: Personal & Demographic Info ── */}
            <SectionLabel>Applicant & Residency Information</SectionLabel>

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
                label="Municipality / Residence"
                value={application?.vendor?.residence || 'Balingasag'}
            />
            <Field
                icon={<MapPin size={11} />}
                label="Complete Home Address"
                value={
                    application?.vendor?.address ||
                    application?.vendor?.residence ||
                    '—'
                }
                colSpan="col-span-2 sm:col-span-2"
            />
            <Field
                icon={<Calendar size={11} />}
                label="Birthdate & Age"
                value={birthdateDisplay}
            />
            <Field
                icon={<User size={11} />}
                label="Sex"
                value={sexDisplay}
            />
            <Field
                icon={<Heart size={11} />}
                label="Civil Status"
                value={civilStatusDisplay}
            />

            {/* ── Section 3: Employment & Finances ── */}
            <SectionLabel>Employment & Financial Capacity</SectionLabel>

            <Field
                icon={<Briefcase size={11} />}
                label="Current Occupation / Business"
                value={application?.vendor?.occupation || 'Not specified'}
                colSpan="col-span-2 sm:col-span-1"
            />
            <Field
                icon={<Coins size={11} />}
                label="Annual Gross Income"
                value={formatAnnualIncome(
                    application?.vendor?.annual_gross_income,
                )}
            />
            <Field
                icon={<User size={11} />}
                label="Account Status"
                value={application?.vendor?.account_status}
            />
        </div>
    );
}
