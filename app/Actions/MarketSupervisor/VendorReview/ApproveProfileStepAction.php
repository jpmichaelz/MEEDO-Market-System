<?php

namespace App\Actions\MarketSupervisor\VendorReview;

use App\Enums\VendorReviewStatus;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorReviewNotification;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class ApproveProfileStepAction
{
    public function execute(Vendor $vendor, User $supervisor, ?string $notes = null): Vendor
    {
        return DB::transaction(function () use ($vendor, $supervisor, $notes) {
            $vendor->refresh();

            // If vendor is already approved, profile step is already satisfied - return without altering status
            if ($vendor->approval_status === VendorReviewStatus::APPROVED->value) {
                return $vendor->fresh(['user', 'letterOfIntent']);
            }

            $vendor->update([
                'approval_status' => VendorReviewStatus::PENDING_LOI_REVIEW->value,
                'supervisor_id' => $supervisor->user_id,
                'rejection_reason' => null, // Clear past profile revision notes
            ]);

            ActivityLogger::log(
                action: 'approve_profile_step',
                subjectType: Vendor::class,
                subjectId: $vendor->vendor_id,
                description: "Market Supervisor {$supervisor->username} approved Step 1 (Profile) for vendor {$vendor->first_name} {$vendor->last_name} (#{$vendor->vendor_id}). Unlocked Step 2 (LOI Review).",
                user: $supervisor
            );

            // Notify vendor
            if ($vendor->user) {
                $vendor->user->notify(new VendorReviewNotification(
                    type: 'success',
                    title: 'Vendor Profile Approved',
                    message: 'Your personal and business profile has been approved by the Market Supervisor. Your Letter of Intent (LOI) is now under review.',
                    notes: $notes,
                    actionUrl: route('vendor.pending-approval')
                ));
            }

            return $vendor->fresh(['user', 'letterOfIntent']);
        });
    }
}
