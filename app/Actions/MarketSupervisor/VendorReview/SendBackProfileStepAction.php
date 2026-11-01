<?php

namespace App\Actions\MarketSupervisor\VendorReview;

use App\Enums\VendorReviewStatus;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorReviewNotification;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class SendBackProfileStepAction
{
    public function execute(Vendor $vendor, User $supervisor, string $notes): Vendor
    {
        return DB::transaction(function () use ($vendor, $supervisor, $notes) {
            $vendor->refresh();

            $vendor->update([
                'approval_status' => VendorReviewStatus::PROFILE_CHANGES_REQUIRED->value,
                'supervisor_id' => $supervisor->user_id,
                'rejection_reason' => $notes,
            ]);

            ActivityLogger::log(
                action: 'request_profile_changes',
                subjectType: Vendor::class,
                subjectId: $vendor->vendor_id,
                description: "Market Supervisor {$supervisor->username} requested Step 1 profile changes for vendor {$vendor->first_name} {$vendor->last_name} (#{$vendor->vendor_id}). Note: {$notes}",
                user: $supervisor
            );

            if ($vendor->user) {
                $vendor->user->notify(new VendorReviewNotification(
                    type: 'warning',
                    title: 'Profile Changes Requested',
                    message: 'The Market Supervisor requested updates to your vendor profile information.',
                    notes: $notes,
                    actionUrl: route('vendor.pending-approval')
                ));
            }

            return $vendor->fresh(['user', 'letterOfIntent']);
        });
    }
}
