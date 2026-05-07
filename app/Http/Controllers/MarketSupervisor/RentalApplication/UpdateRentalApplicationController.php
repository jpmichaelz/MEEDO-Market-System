<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

// Import needed classes
use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Enums\UserRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\MarketSupervisorRequest\UpdateRentalApplicationRequest;
use App\Models\StallRental;

class UpdateRentalApplicationController extends Controller
{
    /**
     * Update the rental application status.
     * This handles when a market supervisor approves or rejects a rental application.
     */
    public function __invoke(UpdateRentalApplicationRequest $request, $id)
    {
        // Log that we received the request for debugging
        \Log::info('UpdateRentalApplicationController called', [
            'id' => $id,
            'request_data' => $request->all(),
            'user_id' => Auth::user()?->user_id,
        ]);

        // Get the current logged-in user
        $auth = Auth::user();

        // Check if the user is a market supervisor
        // If not, show an error page
        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Get the validated data from the form request
        $validated = $request->validated();
        
        // Find the rental application by its ID
        $rentalApplication = RentalApplication::findOrFail($id);
        
        // Log what we're about to do
        \Log::info('Updating rental application', [
            'application_id' => $rentalApplication->application_id,
            'old_status' => $rentalApplication->application_status,
            'new_status' => $validated['application_status'],
        ]);
        
        // Update the rental application with new status and reviewer info
        $updateData = [
            'application_status' => $validated['application_status'],
            'reviewed_at' => now(),              // When it was reviewed
            'reviewed_by' => $auth->user_id,     // Who reviewed it
        ];

        // Add rejection reason if provided
        if (isset($validated['rejection_reason'])) {
            $updateData['rejection_reason'] = $validated['rejection_reason'];
        }

        // Add notes if provided
        if (isset($validated['notes'])) {
            $updateData['notes'] = $validated['notes'];
        }

        $rentalApplication->update($updateData);

        
        // If the application was approved, create a stall rental
        if ($validated['application_status'] === 'approved') {
            // Create a new stall rental record in database
            StallRental::create([
                'vendor_id' => $rentalApplication->vendor_id,     // Who is renting
                'stall_id' => $rentalApplication->stall_id,       // Which stall
                'start_date' => $validated['start_date'] ?? now(), // When rental starts
                'end_date' => $validated['end_date'] ?? now()->addMonth(), // When rental ends
                'rental_status' => 'active',                      // Status is active
                'monthly_rent' => $rentalApplication->stall->rental_rate, // Monthly cost
                'total_amount' => $rentalApplication->stall->rental_rate, // Total amount (same as monthly for now)
            ]);

            // Change the reserved stall's status to occupied
            $rentalApplication->stall()->update(['status' => 'occupied']);
        } elseif ($validated['application_status'] === 'rejected') {
            // If rejected, revert the stall's status to available
            $rentalApplication->stall()->update(['status' => 'available']);
            
            // Send notification to vendor about rejection
            \Log::info('Sending rejection notification to vendor:', [
                'application_id' => $rentalApplication->application_id,
                'vendor_id' => $rentalApplication->vendor_id,
                'rejection_reason' => $validated['rejection_reason'] ?? 'No reason provided',
            ]);
        }

        // Log that we successfully updated everything
        \Log::info('Rental application updated successfully');

        // Go back to the previous page with a success message
        return back()->with('success', 'Application status updated successfully.');
    }
}
