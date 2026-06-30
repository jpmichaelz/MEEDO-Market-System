<?php

namespace App\Observers\Logs;

use App\Models\ActivityLog;
use App\Models\LetterOfIntent;
use App\Models\RentalApplication;
use App\Models\Vendor;
use App\Services\ActivityLogger;

class MarketSupervisorLogObserver
{
    public static function approvedRentalApplication(RentalApplication $application, int $reviewedBy): ActivityLog
    {
        $application->loadMissing('vendor');
        $vendor = $application->vendor;
        $name = $vendor ? self::vendorName($vendor) : 'Unknown vendor';
        $reference = 'APP-'.str_pad((string) $application->application_id, 6, '0', STR_PAD_LEFT);

        return ActivityLogger::log(
            action: 'rental_application_approved',
            subjectType: RentalApplication::class,
            subjectId: $application->application_id,
            description: "Approved {$name} rental application ({$reference})",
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

    private static function vendorName(Vendor $vendor): string
    {
        return trim("{$vendor->first_name} {$vendor->last_name}") ?: 'Unknown vendor';
    }

    private static function vendorActionDescription(Vendor $vendor, string $action): string
    {
        return 'Vendor '.self::vendorName($vendor)." was {$action}";
    }

    private static function resolveUser(int $userId): ?\App\Models\User
    {
        return \App\Models\User::find($userId);
    }
}
