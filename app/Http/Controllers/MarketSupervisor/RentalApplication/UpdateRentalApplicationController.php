<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

// Import needed classes
use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\UpdateRentalApplicationRequest;
use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Services\HttpSmsService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class UpdateRentalApplicationController extends Controller
{
    /**
     * Update the rental application status.
     * This handles when a market supervisor approves or rejects a rental application.
     */
    public function __invoke(
        UpdateRentalApplicationRequest $request,
        $id,
        ApproveRentalApplicationAndCreateTenancy $approveAction
    ) {
        // Log that we received the request for debugging
        Log::info('UpdateRentalApplicationController called', [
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
        Log::info('Updating rental application', [
            'application_id' => $rentalApplication->application_id,
            'old_status' => $rentalApplication->application_status,
            'new_status' => $validated['application_status'],
        ]);

        // Check if application was previously approved and has a stall rental
        $wasPreviouslyApproved = $rentalApplication->application_status === 'approved';
        $existingStallRental = $rentalApplication->stallRental
            ?? StallRental::where('application_id', $rentalApplication->application_id)->first()
            ?? StallRental::where('stall_id', $rentalApplication->stall_id)
                ->where('vendor_id', $rentalApplication->vendor_id)
                ->whereIn('rental_status', ['active', 'pending'])
                ->first();

        if ($validated['application_status'] === 'approved') {
            try {
                // Use our new Action to approve application, create tenancy, and generate first bill
                $approveAction->execute(
                    $rentalApplication,
                    $auth,
                    $validated['occupancy_start_date'],
                    $validated['notes'] ?? null
                );

                // Send SMS notification to vendor upon rental application approval
                $vendor = $rentalApplication->vendor;
                if ($vendor && $vendor->contact_number) {
                    $firstName = $vendor->first_name ?? $vendor->full_name ?? 'Vendor';
                    $stallNumber = $rentalApplication->stall?->stall_number ?? 'assigned stall';
                    $smsMessage = "Hello {$firstName}! 🎉 Your rental application for {$stallNumber} has been approved by the Market Supervisor! Please pay your security deposit within 5 days to confirm your stall occupancy.";
                    app(HttpSmsService::class)->send($vendor->contact_number, $smsMessage);
                }
            } catch (\Exception $e) {
                Log::error('Error approving rental application', [
                    'application_id' => $rentalApplication->application_id,
                    'error' => $e->getMessage(),
                ]);

                return back()->with('error', $e->getMessage());
            }
        } elseif ($validated['application_status'] === 'rejected' || $validated['application_status'] === 'pending') {
            // If status is being set to rejected or pending, and there was an existing stall rental
            if ($wasPreviouslyApproved && $existingStallRental) {
                Log::info('Terminating existing tenancy and handling rental bills', [
                    'rental_id' => $existingStallRental->rental_id,
                ]);

                // Mark stall rental as terminated
                $existingStallRental->update([
                    'rental_status' => 'terminated',
                    'end_date' => now(),
                ]);

                // Cancel unpaid / partial bills to preserve financial audit history
                $existingStallRental->rentalBills()
                    ->whereIn('status', ['pending', 'partial', 'overdue'])
                    ->update(['status' => 'cancelled']);

                // Only mark the stall as available if there are no other active rentals for it
                $otherActiveRentals = StallRental::where('stall_id', $rentalApplication->stall_id)
                    ->where('rental_status', 'active')
                    ->where('rental_id', '!=', $existingStallRental->rental_id)
                    ->count();
                if ($otherActiveRentals === 0) {
                    $rentalApplication->stall()->update(['status' => 'available']);
                }

                // Update the rental application's status and reviewed info
                if ($validated['application_status'] === 'rejected') {
                    $rentalApplication->markAsRejected($auth->user_id, $validated['rejection_reason'] ?? 'No reason provided');
                } else {
                    $rentalApplication->update([
                        'application_status' => 'pending',
                        'reviewed_at' => now(),
                        'reviewed_by' => $auth->user_id,
                    ]);
                }
            } elseif ($validated['application_status'] === 'rejected') {
                // Mark application as rejected
                $rentalApplication->markAsRejected($auth->user_id, $validated['rejection_reason'] ?? 'No reason provided');

                // Only mark the stall as available if there are no active rentals for it
                $otherActiveRentals = StallRental::where('stall_id', $rentalApplication->stall_id)
                    ->where('rental_status', 'active')
                    ->count();
                if ($otherActiveRentals === 0) {
                    $rentalApplication->stall()->update(['status' => 'available']);
                }
            } else {
                // Just update status to pending without rejection reason
                $rentalApplication->update([
                    'application_status' => 'pending',
                    'reviewed_at' => now(),
                    'reviewed_by' => $auth->user_id,
                ]);
            }

            // Send notification to vendor about status change
            Log::info('Sending status change notification to vendor:', [
                'application_id' => $rentalApplication->application_id,
                'vendor_id' => $rentalApplication->vendor_id,
                'new_status' => $validated['application_status'],
            ]);
        }

        // Log that we successfully updated everything
        Log::info('Rental application updated successfully');

        // Go back to the previous page (no flash message to avoid duplicates)
        return back();
    }
}
