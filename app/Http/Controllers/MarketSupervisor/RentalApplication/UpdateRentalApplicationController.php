<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Enums\UserRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UpdateRentalApplicationController extends Controller
{
    /**
     * Update the rental application status.
     */
    public function __invoke(Request $request, $id)
    {
        \Log::info('UpdateRentalApplicationController called', [
            'id' => $id,
            'request_data' => $request->all(),
            'user_id' => Auth::user()?->user_id,
        ]);

        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'application_status' => 'required|in:draft,under_review,approved,pending,rejected',
        ]);

        $rentalApplication = RentalApplication::findOrFail($id);
        
        \Log::info('Updating rental application', [
            'application_id' => $rentalApplication->application_id,
            'old_status' => $rentalApplication->application_status,
            'new_status' => $validated['application_status'],
        ]);
        
        $rentalApplication->update([
            'application_status' => $validated['application_status'],
            'reviewed_at' => now(),
            'reviewed_by' => $auth->user_id,
        ]);

        \Log::info('Rental application updated successfully');

        // For Inertia requests, we should not return JSON
        // Let Inertia handle the response naturally
        return back()->with('success', 'Application status updated successfully.');
    }
}
