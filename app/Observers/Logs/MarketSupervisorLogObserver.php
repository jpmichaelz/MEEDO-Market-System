<?php

namespace App\Observers\Logs;

use App\Models\ActivityLog;
use App\Models\LetterOfIntent;
use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\ActivityLogger;

class MarketSupervisorLogObserver
{
    public static function approvedRentalApplication(
        RentalApplication $application,
        int $reviewedBy,
        bool $overrodeScheduledRaffle = false,
        ?string $justification = null
    ): ActivityLog {
        $application->loadMissing('vendor');
        $vendor = $application->vendor;
        $name = $vendor ? self::vendorName($vendor) : 'Unknown vendor';
        $reference = 'APP-'.str_pad((string) $application->application_id, 6, '0', STR_PAD_LEFT);

        $action = $overrodeScheduledRaffle ? 'rental_application_approved_manual_override' : 'rental_application_approved';
        $overrideSuffix = $overrodeScheduledRaffle ? ' — Manually overrode scheduled raffle draw' : '';
        if ($overrodeScheduledRaffle && ! empty(trim((string) $justification))) {
            $overrideSuffix .= ' (Justification: '.trim((string) $justification).')';
        }

        return ActivityLogger::log(
            action: $action,
            subjectType: RentalApplication::class,
            subjectId: $application->application_id,
            description: "Approved {$name} rental application ({$reference}){$overrideSuffix}",
            user: self::resolveUser($reviewedBy)
        );
    }

    public static function approvedLetterOfIntent(LetterOfIntent $letterOfIntent, Vendor $vendor, int $reviewedBy): ActivityLog
    {
        $name = self::vendorName($vendor);

        return ActivityLogger::log(
            action: 'letter_of_intent_approved',
            subjectType: LetterOfIntent::class,
            subjectId: $letterOfIntent->loi_id,
            description: "Approved {$name} letter of intent",
            user: self::resolveUser($reviewedBy)
        );
    }

    public static function rejectedVendor(Vendor $vendor, int $reviewedBy): ActivityLog
    {
        return ActivityLogger::log(
            action: 'vendor_rejected',
            subjectType: Vendor::class,
            subjectId: $vendor->vendor_id,
            description: self::vendorActionDescription($vendor, 'rejected'),
            user: self::resolveUser($reviewedBy)
        );
    }

    public static function terminatedStallRental(StallRental $rental, int $reviewedBy): ActivityLog
    {
        $rental->loadMissing(['vendor', 'stall']);
        $vendor = $rental->vendor;
        $vendorName = $vendor ? self::vendorName($vendor) : 'Unknown vendor';
        $stallNumber = $rental->stall?->stall_number ?? "Stall #{$rental->stall_id}";
        $reasonFormatted = ucfirst(str_replace('_', ' ', $rental->termination_reason ?? 'voluntary'));

        $desc = "Terminated stall contract for {$vendorName} ({$stallNumber}). Reason: {$reasonFormatted}";
        if ($rental->balance_override) {
            $desc .= " (Balance Override: {$rental->balance_override_notes})";
        }

        return ActivityLogger::log(
            action: 'stall_rental_terminated',
            subjectType: StallRental::class,
            subjectId: $rental->rental_id,
            description: $desc,
            user: self::resolveUser($reviewedBy)
        );
    }

    private static function vendorName(Vendor $vendor): string
    {
        return trim("{$vendor->first_name} {$vendor->last_name}") ?: 'Unknown vendor';
    }

    private static function vendorActionDescription(Vendor $vendor, string $action): string
    {
        return 'Vendor '.self::vendorName($vendor)." was {$action}";
    }

    private static function resolveUser(int $userId): ?User
    {
        return User::find($userId);
    }
}
