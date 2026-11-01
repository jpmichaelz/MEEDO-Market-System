<?php

namespace App\Actions\MarketSupervisor\VendorReview;

use App\Enums\VendorReviewStatus;
use App\Models\Staff;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\LoiApprovedNotification;
use App\Notifications\VendorApprovedAlert;
use App\Notifications\VendorReviewNotification;
use App\Services\ActivityLogger;
use App\Services\VendorQrCodeService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApproveLoiStepAction
{
    public function __construct(
        protected VendorQrCodeService $qrCodeService
    ) {}

    public function execute(Vendor $vendor, User $supervisor, ?string $notes = null): Vendor
    {
        return DB::transaction(function () use ($vendor, $supervisor, $notes) {
            $vendor->refresh();

            // Strict sequential stepper enforcement: Step 1 (Profile) must be approved first!
            $allowedStatuses = [
                VendorReviewStatus::PENDING_LOI_REVIEW->value,
                VendorReviewStatus::NEEDS_IN_PERSON_VISIT->value,
            ];

            if (! in_array($vendor->approval_status, $allowedStatuses, true)) {
                throw ValidationException::withMessages([
                    'step' => 'Step 1 (Profile Review) must be approved before approving the Letter of Intent.',
                ]);
            }

            $staff = Staff::where('user_id', $supervisor->user_id)->first();

            // Approve the latest active Letter of Intent
            $loi = $vendor->letterOfIntent;
            if ($loi) {
                $loi->update([
                    'approval_status' => 'approved',
                    'reviewed_by' => $staff?->staff_id,
                    'review_date' => now(),
                ]);
            }

            // Activate vendor upon final approval of both steps
            $vendor->update([
                'approval_status' => VendorReviewStatus::APPROVED->value,
                'account_status' => 'active',
                'supervisor_id' => $supervisor->user_id,
                'rejection_reason' => null,
            ]);

            // Ensure vendor has QR Code generated
            try {
                if (empty($vendor->qr_code) || empty($vendor->qr_value)) {
                    $this->qrCodeService->generateForVendor($vendor);
                }
            } catch (\Throwable $e) {
                // Non-blocking for QR generation failure
            }

            ActivityLogger::log(
                action: 'approve_loi_step',
                subjectType: Vendor::class,
                subjectId: $vendor->vendor_id,
                description: "Market Supervisor {$supervisor->username} approved Step 2 (Letter of Intent) and finalized activation for vendor {$vendor->first_name} {$vendor->last_name} (#{$vendor->vendor_id}).",
                user: $supervisor
            );

            if ($vendor->user) {
                $fullName = trim("{$vendor->first_name} {$vendor->last_name}") ?: $vendor->user->username;
                $vendor->user->notify(new VendorApprovedAlert($fullName));
                $vendor->user->notify(new LoiApprovedNotification($fullName));
                $vendor->user->notify(new VendorReviewNotification(
                    type: 'success',
                    title: 'Vendor Account Fully Activated',
                    message: 'Congratulations! Both your Profile and Letter of Intent have been approved. You now have full access to your vendor portal.',
                    notes: $notes,
                    actionUrl: route('vendor.dashboard')
                ));
            }

            return $vendor->fresh(['user', 'letterOfIntent']);
        });
    }
}
