<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Models\Staff;
use App\Models\User;
use App\Notifications\VendorApprovedAlert;
use App\Observers\Logs\MarketSupervisorLogObserver;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UpdateApprovalController extends Controller
{
    /**
     * Update vendor approval status or rental application status.
     */
    public function update(Request $request, string $id)
    {
        \Log::info('=== UPDATE APPROVAL CONTROLLER CALLED ===');
        \Log::info('updateApproval called', ['id' => $id, 'approval_status' => $request->approval_status, 'application_status' => $request->application_status]);

        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            \Log::error('Unauthorized access attempt', ['user_id' => $auth->user_id, 'role' => $auth->role]);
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
            $vendor->vendor->approval_status = $request->approval_status;
            $saved = $vendor->vendor->save();

            // Update letter of intent with reviewer information if it exists
            if ($vendor->vendor->letterOfIntent) {
                // Get the staff record for the current user
                $staff = Staff::where('user_id', $auth->user_id)->first();

                if ($staff) {
                    $vendor->vendor->letterOfIntent->reviewed_by = $staff->staff_id;
                    $vendor->vendor->letterOfIntent->review_date = now();
                    $vendor->vendor->letterOfIntent->save();

                    \Log::info('Letter of intent reviewer information updated', [
                        'vendor_id' => $vendor->user_id,
                        'user_id' => $auth->user_id,
                        'staff_id' => $staff->staff_id,
                        'review_date' => now(),
                        'reviewer_name' => $auth->first_name.' '.$auth->last_name,
                    ]);
                } else {
                    \Log::warning('No staff record found for user', ['user_id' => $auth->user_id]);
                }
            }

            // Send notification to vendor if status changed
            if ($oldStatus !== $request->approval_status) {
                $vendorName = $vendor->first_name.' '.$vendor->last_name;

                if ($request->approval_status === 'approved') {
                    if ($vendor->vendor->letterOfIntent) {
                        MarketSupervisorLogObserver::approvedLetterOfIntent(
                            $vendor->vendor->letterOfIntent,
                            $vendor->vendor,
                            $auth->user_id
                        );
                    }

                    $vendor->notify(new VendorApprovedAlert($vendorName));
                    \Log::info('Vendor approval database notification sent', ['vendor_id' => $vendor->user_id, 'vendor_name' => $vendorName]);
                } elseif ($request->approval_status === 'pending') {
                    // Logic for rejection notification can go here later
                    \Log::info('Vendor pending database notification sent', ['vendor_id' => $vendor->user_id, 'vendor_name' => $vendorName]);
                }
            }

            \Log::info('Approval status update attempt', [
                'vendor_id' => $vendor->user_id,
                'new_status' => $request->approval_status,
                'old_status' => $oldStatus,
                'saved' => $saved,
                'vendor_before_save' => $vendor->vendor->getOriginal(),
                'vendor_after_save' => $vendor->vendor->fresh(),
            ]);

            if (! $saved) {
                \Log::error('Failed to save vendor approval status', [
                    'vendor_id' => $vendor->user_id,
                    'approval_status' => $request->approval_status,
                ]);
            }
        } else {
            \Log::error('Vendor record not found', ['user_id' => $vendor->user_id]);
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
        \Log::info('Updating rental application status');

        $request->validate([
            'application_status' => 'required|in:draft,under_review,approved,pending,rejected',
        ]);

        // Find the rental application by the vendor user_id
        $vendor = User::where('role', UserRole::VENDOR)->findOrFail($request->id);
        $rentalApplication = RentalApplication::where('vendor_id', $vendor->vendor->vendor_id)->first();

        if (! $rentalApplication) {
            \Log::error('Rental application not found', ['vendor_id' => $vendor->vendor->vendor_id]);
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
        $saved = $rentalApplication->save();

        \Log::info('Rental application status updated', [
            'application_id' => $rentalApplication->application_id,
            'vendor_id' => $rentalApplication->vendor_id,
            'old_status' => $oldStatus,
            'new_status' => $request->application_status,
            'saved' => $saved,
        ]);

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
