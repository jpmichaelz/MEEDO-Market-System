<?php

namespace App\Observers\Logs;

use App\Models\ActivityLog;
use App\Models\RentalApplication;
use App\Models\User;
use App\Services\ActivityLogger;

class VendorLogObserver
{
    public static function deletedRentalApplication(RentalApplication $application, ?User $user = null): ActivityLog
    {
        $reference = 'APP-'.str_pad((string) $application->application_id, 6, '0', STR_PAD_LEFT);
        $stallNumber = $application->stall?->stall_number ?? 'Unknown';

        return ActivityLogger::deleted(
            modelClass: RentalApplication::class,
            modelId: $application->application_id,
            description: "Deleted rental application {$reference} for stall {$stallNumber}",
            user: $user
        );
    }
}
