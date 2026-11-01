<?php

namespace App\Enums;

enum VendorReviewStatus: string
{
    case PENDING_PROFILE_REVIEW = 'pending_profile_review';
    case PROFILE_CHANGES_REQUIRED = 'profile_changes_required';
    case PENDING_LOI_REVIEW = 'pending_loi_review';
    case LOI_REVISION_REQUIRED = 'loi_revision_required';
    case NEEDS_IN_PERSON_VISIT = 'needs_in_person_visit';
    case APPROVED = 'approved';

    public function label(): string
    {
        return match ($this) {
            self::PENDING_PROFILE_REVIEW => 'Pending Profile Review',
            self::PROFILE_CHANGES_REQUIRED => 'Profile Changes Required',
            self::PENDING_LOI_REVIEW => 'Pending LOI Review',
            self::LOI_REVISION_REQUIRED => 'LOI Revision Required',
            self::NEEDS_IN_PERSON_VISIT => 'Needs In-Person Visit',
            self::APPROVED => 'Approved',
        };
    }

    public function isProfileApproved(): bool
    {
        return in_array($this, [
            self::PENDING_LOI_REVIEW,
            self::LOI_REVISION_REQUIRED,
            self::NEEDS_IN_PERSON_VISIT,
            self::APPROVED,
        ], true);
    }

    public function isLoiReviewable(): bool
    {
        return in_array($this, [
            self::PENDING_LOI_REVIEW,
            self::LOI_REVISION_REQUIRED,
            self::NEEDS_IN_PERSON_VISIT,
        ], true);
    }
}
