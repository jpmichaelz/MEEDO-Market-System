<?php

namespace App\Actions\MarketSupervisor\VendorReview;

use App\Enums\VendorReviewStatus;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorReviewNotification;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;

class ResetLoiAttemptsAction
{
    public function execute(Vendor $vendor, User $supervisor, ?string $notes = null): Vendor
    {
        return DB::transaction(function () use ($vendor, $supervisor, $notes) {
            $vendor->refresh();

            $vendor->update([
                'approval_status' => VendorReviewStatus::LOI_REVISION_REQUIRED->value,
                'supervisor_id' => $supervisor->user_id,
                'rejection_reason' => $notes ?: 'Supervisor granted an additional LOI upload attempt.',
            ]);

            ActivityLogger::log(
                action: 'reset_loi_attempts',
                subjectType: Vendor::class,
                subjectId: $vendor->vendor_id,
                description: "Market Supervisor {$supervisor->username} reset LOI attempts for vendor {$vendor->first_name} {$vendor->last_name} (#{$vendor->vendor_id}), allowing another online submission.",
                user: $supervisor
            );

            if ($vendor->user) {
                $vendor->user->notify(new VendorReviewNotification(
                    type: 'info',
                    title: 'Additional LOI Attempt Granted',
                    message: 'The Market Supervisor has cleared your revision restriction. You may now upload a new Letter of Intent.',
                    notes: $notes,
                    actionUrl: route('vendor.pending-approval')
                ));
            }

            return $vendor->fresh(['user', 'letterOfIntent']);
        });
    }
}
