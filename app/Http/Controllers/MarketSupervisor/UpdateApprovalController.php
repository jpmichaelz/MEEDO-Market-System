<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Support\Facades\Auth;
use App\Models\Staff;
use App\Http\Controllers\NotificationController;

class UpdateApprovalController extends Controller
{
    /**
     * Update vendor approval status.
     */
    public function update(Request $request, string $id)
    {
        \Log::info('=== UPDATE APPROVAL CONTROLLER CALLED ===');
        \Log::info('updateApproval called', ['id' => $id, 'approval_status' => $request->approval_status]);
        
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            \Log::error('Unauthorized access attempt', ['user_id' => $auth->user_id, 'role' => $auth->role]);
            abort(403, 'Unauthorized action.');
        }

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
                        'reviewer_name' => $auth->first_name . ' ' . $auth->last_name
                    ]);
                } else {
                    \Log::warning('No staff record found for user', ['user_id' => $auth->user_id]);
                }
            }

            // Send notification to vendor if status changed
            if ($oldStatus !== $request->approval_status) {
                $notificationController = new NotificationController();
                $vendorName = $vendor->vendor->first_name . ' ' . $vendor->vendor->last_name;
                
                if ($request->approval_status === 'approved') {
                    $notificationController->notifyVendorApproved($vendorName);
                    \Log::info('Vendor approval notification sent', ['vendor_id' => $vendor->user_id, 'vendor_name' => $vendorName]);
                } elseif ($request->approval_status === 'pending') {
                    // If status is changed back to pending, this is effectively a rejection
                    $notificationController->notifyVendorRejected($vendorName, 'Your approval status has been changed back to pending.');
                    \Log::info('Vendor pending notification sent', ['vendor_id' => $vendor->user_id, 'vendor_name' => $vendorName]);
                }
            }
            
            \Log::info('Approval status update attempt', [
                'vendor_id' => $vendor->user_id, 
                'new_status' => $request->approval_status,
                'old_status' => $oldStatus,
                'saved' => $saved,
                'vendor_before_save' => $vendor->vendor->getOriginal(),
                'vendor_after_save' => $vendor->vendor->fresh()
            ]);
            
            if (!$saved) {
                \Log::error('Failed to save vendor approval status', [
                    'vendor_id' => $vendor->user_id,
                    'approval_status' => $request->approval_status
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
                'approval_status' => $vendor->vendor->approval_status
            ]);
        }

        // Return back with a success message for regular form submissions
        return back()->with('success', 'Approval status updated successfully');
    }
}
