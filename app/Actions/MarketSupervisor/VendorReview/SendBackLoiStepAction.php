<?php

namespace App\Actions\MarketSupervisor\VendorReview;

use App\Enums\VendorReviewStatus;
use App\Models\LetterOfIntent;
use App\Models\Staff;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorReviewNotification;
use App\Services\ActivityLogger;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SendBackLoiStepAction
{
    public const MAX_LOI_ATTEMPTS = 3;

    public function execute(Vendor $vendor, User $supervisor, string $notes): Vendor
    {
        return DB::transaction(function () use ($vendor, $supervisor, $notes) {
            $vendor->refresh();

            // Strict sequential stepper enforcement: Step 1 (Profile) must be approved first!
            $allowedStatuses = [
                VendorReviewStatus::PENDING_LOI_REVIEW->value,
                VendorReviewStatus::LOI_REVISION_REQUIRED->value,
                VendorReviewStatus::NEEDS_IN_PERSON_VISIT->value,
                VendorReviewStatus::APPROVED->value,
            ];

            if (! in_array($vendor->approval_status, $allowedStatuses, true)) {
                throw ValidationException::withMessages([
                    'step' => 'Step 1 (Profile Review) must be approved before reviewing the Letter of Intent.',
                ]);
            }

            $staff = Staff::where('user_id', $supervisor->user_id)->first();

            // Mark the active pending LOI under review as rejected (preserved in history)
            $currentLoi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->where('approval_status', 'pending')
                ->latest('loi_id')
                ->first() ?? $vendor->letterOfIntent;

            if ($currentLoi && $currentLoi->approval_status !== 'rejected') {
                $currentLoi->update([
                    'approval_status' => 'rejected',
                    'reviewed_by' => $staff?->staff_id,
                    'review_date' => now(),
                ]);
            }

            // Count total historical rejected revisions
            $totalAttempts = LetterOfIntent::where('vendor_id', $vendor->vendor_id)
                ->where('approval_status', 'rejected')
                ->count();

            $isCapped = $totalAttempts >= self::MAX_LOI_ATTEMPTS;
            $newStatus = $isCapped
                ? VendorReviewStatus::NEEDS_IN_PERSON_VISIT->value
                : VendorReviewStatus::LOI_REVISION_REQUIRED->value;

            $vendor->update([
                'approval_status' => $newStatus,
                'supervisor_id' => $supervisor->user_id,
                'rejection_reason' => $notes,
            ]);

            $logDesc = $isCapped
                ? "Market Supervisor {$supervisor->username} sent back LOI for vendor {$vendor->first_name} {$vendor->last_name} (#{$vendor->vendor_id}). Reached attempt cap ({$totalAttempts}/".self::MAX_LOI_ATTEMPTS.'). Status set to Needs In-Person Visit.'
                : "Market Supervisor {$supervisor->username} requested LOI revision for vendor {$vendor->first_name} {$vendor->last_name} (#{$vendor->vendor_id}) [Attempt {$totalAttempts}/".self::MAX_LOI_ATTEMPTS."]. Note: {$notes}";

            ActivityLogger::log(
                action: 'request_loi_revision',
                subjectType: Vendor::class,
                subjectId: $vendor->vendor_id,
                description: $logDesc,
                user: $supervisor
            );

            if ($vendor->user) {
                if ($isCapped) {
                    $vendor->user->notify(new VendorReviewNotification(
                        type: 'warning',
                        title: 'In-Person Consultation Required',
                        message: 'Your Letter of Intent has reached the maximum revision attempts. Please visit the MEEDO Office in Balingasag with physical documentation for in-person review.',
                        notes: $notes,
                        actionUrl: route('vendor.pending-approval')
                    ));
                } else {
                    $vendor->user->notify(new VendorReviewNotification(
                        type: 'warning',
                        title: 'Letter of Intent Revision Required',
                        message: 'The Market Supervisor requested a revision to your submitted Letter of Intent. Please review the notes and upload a new signed copy.',
                        notes: $notes,
                        actionUrl: route('vendor.pending-approval')
                    ));
                }
            }

            return $vendor->fresh(['user', 'letterOfIntent']);
        });
    }
}
