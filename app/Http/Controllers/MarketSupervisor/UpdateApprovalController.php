<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Support\Facades\Auth;

class UpdateApprovalController extends Controller
{
    /**
     * Update vendor approval status.
     */
    public function update(Request $request, string $id)
    {
        \Log::info('updateApproval called', ['id' => $id, 'approval_status' => $request->approval_status]);
        
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            \Log::error('Unauthorized access attempt', ['user_id' => $auth->user_id, 'role' => $auth->role]);
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with('vendor')->where('role', UserRole::VENDOR)->findOrFail($id);
        
        $request->validate([
            'approval_status' => 'required|in:approved,pending',
        ]);

        if ($vendor->vendor) {
            $vendor->vendor->approval_status = $request->approval_status;
            $vendor->vendor->save();
            \Log::info('Approval status updated', ['vendor_id' => $vendor->user_id, 'new_status' => $vendor->vendor->approval_status]);
        } else {
            \Log::error('Vendor record not found', ['user_id' => $vendor->user_id]);
        }

        // Return back with a success message for Inertia
        return back()->with('success', 'Approval status updated successfully');
    }
}
