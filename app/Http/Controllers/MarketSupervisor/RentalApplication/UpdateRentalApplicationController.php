<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

// Import needed classes
use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\UpdateRentalApplicationRequest;
use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Notifications\TenancyCreatedRccNotification;
use App\Services\HttpSmsService;
use App\Services\NotificationService;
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
                $vendorName = $vendor?->first_name ? trim(($vendor->first_name ?? '').' '.($vendor->last_name ?? '')) : ($vendor?->full_name ?? 'Vendor');
                $stallNumber = $rentalApplication->stall?->stall_number ?? 'assigned stall';
                $rentalRate = (float) ($rentalApplication->stall?->rental_rate ?? 0);

                if ($vendor && $vendor->contact_number) {
                    $firstName = $vendor->first_name ?? $vendor->full_name ?? 'Vendor';
                    $smsMessage = "Hello {$firstName}! 🎉 Your rental application for {$stallNumber} has been approved by the Market Supervisor! Please pay your security deposit within 7 days (1 week) to confirm your stall occupancy.";
                    app(HttpSmsService::class)->send($vendor->contact_number, $smsMessage);
                }

                // Notify all RCC users (+ Head) about the pending security deposit
                app(NotificationService::class)->sendToRole(
                    new TenancyCreatedRccNotification($vendorName, $stallNumber, $rentalRate),
                    UserRole::REVENUE_CLERK_COLLECTOR->value
                );
            } catch (\Exception $e) {
                Log::error('Error approving rental application', [
                    'application_id' => $rentalApplication->application_id,
                    'error' => $e->getMessage(),
                ]);

                return back()->with('error', $e->getMessage());
            }
        } elseif (in_array($validated['application_status'], ['rejected', 'cancelled', 'pending'], true)) {
            $newStatus = $validated['application_status'];
            $reason = $validated['rejection_reason'] ?? $validated['notes'] ?? 'Application approval was revoked by the Market Supervisor.';

            // If status is being set to rejected, cancelled (revoked), or pending, and there was an existing stall rental
            if ($wasPreviouslyApproved && $existingStallRental) {
                Log::info('Terminating existing tenancy and handling rental bills', [
                    'rental_id' => $existingStallRental->rental_id,
                    'new_status' => $newStatus,
                ]);

                // Mark stall rental as terminated
                $existingStallRental->update([
                    'rental_status' => 'terminated',
                    'end_date' => now(),
                    'terminated_at' => now(),
                    'terminated_by' => $auth->user_id,
                    'termination_reason' => 'voluntary',
                    'termination_notes' => "Tenancy terminated due to application status change to {$newStatus}: {$reason}",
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
                if ($newStatus === 'rejected') {
                    $rentalApplication->markAsRejected($auth->user_id, $reason);
                } elseif ($newStatus === 'cancelled') {
                    $rentalApplication->update([
                        'application_status' => 'cancelled',
                        'reviewed_at' => now(),
                        'reviewed_by' => $auth->user_id,
                        'rejection_reason' => $reason,
                        'notes' => $validated['notes'] ?? $reason,
                    ]);
                } else {
                    $rentalApplication->update([
                        'application_status' => 'pending',
                        'reviewed_at' => now(),
                        'reviewed_by' => $auth->user_id,
                    ]);
                }
            } elseif ($newStatus === 'rejected') {
                // Mark application as rejected
                $rentalApplication->markAsRejected($auth->user_id, $reason);

                // Only mark the stall as available if there are no active rentals for it
                $otherActiveRentals = StallRental::where('stall_id', $rentalApplication->stall_id)
                    ->where('rental_status', 'active')
                    ->count();
                if ($otherActiveRentals === 0) {
                    $rentalApplication->stall()->update(['status' => 'available']);
                }
            } elseif ($newStatus === 'cancelled') {
                $rentalApplication->update([
                    'application_status' => 'cancelled',
                    'reviewed_at' => now(),
                    'reviewed_by' => $auth->user_id,
                    'rejection_reason' => $reason,
                    'notes' => $validated['notes'] ?? $reason,
                ]);

                // Mark stall as available if no active rentals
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

            // Send notification to vendor about revocation / cancellation via SMS and notification service
            $vendor = $rentalApplication->vendor;
            $stallNumber = $rentalApplication->stall?->stall_number ?? 'assigned stall';
            if ($newStatus === 'cancelled' && $vendor) {
                if ($vendor->contact_number) {
                    $firstName = $vendor->first_name ?? $vendor->full_name ?? 'Vendor';
                    $smsMessage = "Hello {$firstName}, your rental approval for {$stallNumber} has been REVOKED by the Market Supervisor. Reason: {$reason}. If you wish to lease a stall, please submit a new rental application.";
                    try {
                        app(HttpSmsService::class)->send($vendor->contact_number, $smsMessage);
                    } catch (\Exception $e) {
                        Log::error('Failed sending revocation SMS to vendor: '.$e->getMessage());
                    }
                }
            }

            Log::info('Sending status change notification to vendor:', [
                'application_id' => $rentalApplication->application_id,
                'vendor_id' => $rentalApplication->vendor_id,
                'new_status' => $newStatus,
            ]);
        }

        // Log that we successfully updated everything
        Log::info('Rental application updated successfully');

        // Go back to the previous page (no flash message to avoid duplicates)
        return back();
    }
}
