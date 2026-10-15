<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Models\Staff;
use App\Models\User;
use App\Notifications\ApplicationApprovedNotification;
use App\Notifications\LoiApprovedNotification;
use App\Notifications\TenancyCreatedRccNotification;
use App\Notifications\VendorRejectedAlert;
use App\Observers\Logs\MarketSupervisorLogObserver;
use App\Services\HttpSmsService;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class UpdateApprovalController extends Controller
{
    /**
     * Update vendor approval status or rental application status.
     */
    public function update(Request $request, string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Check if this is a rental application update
        if ($request->has('application_status')) {
            return $this->updateRentalApplication($request, $auth);
        }

        // Original vendor approval logic
        $vendor = User::with(['vendor', 'vendor.letterOfIntent'])->where('role', UserRole::VENDOR)->findOrFail($id);

        $request->validate([
            'approval_status' => 'required|in:approved,pending',
        ]);

        if ($vendor->vendor) {
            $oldStatus = $vendor->vendor->approval_status;

            if ($request->approval_status === 'approved') {
                $recordSource = $vendor->vendor->record_source ?? 'digital';
                $isImported = in_array($recordSource, ['walk_in_digital', 'imported_manual', 'imported_legacy']);

                if ($isImported) {
                    $loi = $vendor->vendor->letterOfIntent;
                    if (! $loi || in_array($loi->approval_status, ['cancelled', 'rejected'])) {
                        $msg = 'Cannot approve: this vendor has not submitted a valid Letter of Intent yet.';
                        if ($request->expectsJson()) {
                            return response()->json(['success' => false, 'message' => $msg], 422);
                        }

                        return back()->with('error', $msg);
                    }
                }
            } elseif ($request->approval_status === 'pending') {
                $hasActiveRental = $vendor->vendor->stallRentals()
                    ->where('rental_status', 'active')
                    ->exists();

                if ($hasActiveRental) {
                    $msg = 'Cannot reset vendor status to pending: vendor already has an active stall rental.';
                    if ($request->expectsJson()) {
                        return response()->json(['success' => false, 'message' => $msg], 422);
                    }

                    return back()->with('error', $msg);
                }
            }

            $vendor->vendor->approval_status = $request->approval_status;
            $saved = $vendor->vendor->save();

            Log::info('Vendor approval status updated by supervisor', [
                'vendor_id' => $vendor->user_id,
                'supervisor_id' => $auth->user_id,
                'old_status' => $oldStatus,
                'new_status' => $request->approval_status,
            ]);

            // Update letter of intent with reviewer information and approval status if it exists
            if ($vendor->vendor->letterOfIntent) {
                // Get the staff record for the current user
                $staff = Staff::where('user_id', $auth->user_id)->first();

                if ($staff) {
                    $vendor->vendor->letterOfIntent->reviewed_by = $staff->staff_id;
                    $vendor->vendor->letterOfIntent->review_date = now();
                }
                $vendor->vendor->letterOfIntent->approval_status = $request->approval_status;
                $vendor->vendor->letterOfIntent->save();
            }

            // Send notification to vendor if status changed
            if ($oldStatus !== $request->approval_status) {
                $vendorProfile = $vendor->vendor;
                $vendorName = $vendorProfile
                    ? trim("{$vendorProfile->first_name} {$vendorProfile->last_name}")
                    : ($vendor->full_name ?? $vendor->username);

                if ($request->approval_status === 'approved') {
                    if ($vendorProfile && $vendorProfile->letterOfIntent) {
                        MarketSupervisorLogObserver::approvedLetterOfIntent(
                            $vendorProfile->letterOfIntent,
                            $vendorProfile,
                            $auth->user_id
                        );
                    }

                    $vendorUser = $vendorProfile?->user ?? $vendor;
                    // Dismiss any previous LOI rejection alerts so stale rejection toasts do not linger
                    $vendorUser->unreadNotifications()
                        ->where('type', VendorRejectedAlert::class)
                        ->update(['read_at' => now()]);
                    app(NotificationService::class)->clearUnreadCountCache($vendorUser);

                    app(NotificationService::class)->send(
                        new LoiApprovedNotification($vendorName),
                        $vendorUser
                    );

                    // Send SMS to vendor's registered contact number
                    if ($vendorProfile && $vendorProfile->contact_number) {
                        $firstName = $vendorProfile->first_name ?: $vendorName;
                        $smsMessage = "Hello {$firstName}! Your vendor account at MEEDO Market System "
                            .'has been approved by the Market Supervisor. '
                            .'You can now log in and access your dashboard. Welcome aboard!';
                        app(HttpSmsService::class)->send($vendorProfile->contact_number, $smsMessage);
                    }
                }
            }
        }

        // Return JSON response for AJAX requests
        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Approval status updated successfully',
                'approval_status' => $vendor->vendor->approval_status,
            ]);
        }

        // Return back with a success message for regular form submissions
        return back()->with('success', 'Approval status updated successfully');
    }

    /**
     * Update rental application status.
     */
    private function updateRentalApplication(Request $request, $auth)
    {
        $request->validate([
            'application_status' => 'required|in:draft,under_review,approved,pending,rejected',
        ]);

        // Find the rental application by the vendor user_id
        $vendor = User::where('role', UserRole::VENDOR)->findOrFail($request->id);
        $rentalApplication = RentalApplication::where('vendor_id', $vendor->vendor->vendor_id)->first();

        if (! $rentalApplication) {
            if ($request->header('X-Inertia')) {
                return back()->with('error', 'Rental application not found');
            }

            return response()->json([
                'success' => false,
                'message' => 'Rental application not found',
            ], 404);
        }

        $oldStatus = $rentalApplication->application_status;
        $rentalApplication->application_status = $request->application_status;
        $rentalApplication->reviewed_at = now();
        $rentalApplication->reviewed_by = $auth->user_id;
        $rentalApplication->save();

        if ($oldStatus !== $request->application_status && $request->application_status === 'approved') {
            $vendorUser = $vendor->vendor?->user ?? $vendor;
            $stallNumber = $rentalApplication->stall?->stall_number ?? 'Stall';
            $vendorName = $vendor->vendor?->full_name ?? $vendor->name;
            $rentalRate = (float) ($rentalApplication->stall?->rental_rate ?? 0);

            app(NotificationService::class)->send(
                new ApplicationApprovedNotification($vendorName, $stallNumber),
                $vendorUser
            );

            // Notify all RCC users (+ Head) about the pending security deposit
            app(NotificationService::class)->sendToRole(
                new TenancyCreatedRccNotification($vendorName, $stallNumber, $rentalRate),
                UserRole::REVENUE_CLERK_COLLECTOR->value
            );

            if ($vendor->vendor && $vendor->vendor->contact_number) {
                $firstName = $vendor->vendor->first_name ?? $vendorName;
                $smsMessage = "Hello {$firstName}! 🎉 Your rental application for Stall {$stallNumber} at MEEDO Market System has been approved by the Market Supervisor. You can now log in and access your dashboard. Welcome aboard!";
                app(HttpSmsService::class)->send($vendor->vendor->contact_number, $smsMessage);
            }
        }

        // For Inertia requests, return back with success message
        if ($request->header('X-Inertia')) {
            return back()->with('success', 'Application status updated successfully');
        }

        // For AJAX requests, return JSON
        return response()->json([
            'success' => true,
            'message' => 'Application status updated successfully',
            'data' => [
                'application_id' => $rentalApplication->application_id,
                'application_status' => $rentalApplication->application_status,
                'reviewed_at' => $rentalApplication->reviewed_at,
            ],
        ]);
    }
}
