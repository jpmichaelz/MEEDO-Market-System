<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Notifications\ApplicationRejectedNotification;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class RejectRentalApplicationController extends Controller
{
    /**
     * Reject a rental application.
     */
    public function __invoke(Request $request, $id)
    {
        $auth = Auth::user();

        if (! $auth || $auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'min:10', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $rentalApplication = RentalApplication::with(['vendor.user', 'stall', 'stallRental'])->findOrFail($id);

        DB::transaction(function () use ($auth, $validated, $rentalApplication) {
            $wasPreviouslyApproved = $rentalApplication->application_status === 'approved';
            $existingStallRental = $rentalApplication->stallRental
                ?? StallRental::where('application_id', $rentalApplication->application_id)->first()
                ?? StallRental::where('stall_id', $rentalApplication->stall_id)
                    ->where('vendor_id', $rentalApplication->vendor_id)
                    ->whereIn('rental_status', ['active', 'pending'])
                    ->first();

            if ($wasPreviouslyApproved && $existingStallRental) {
                Log::info('Terminating existing tenancy due to application rejection', [
                    'rental_id' => $existingStallRental->rental_id,
                ]);

                $existingStallRental->update([
                    'rental_status' => 'terminated',
                    'end_date' => now(),
                ]);

                // Cancel unpaid / partial bills to preserve financial audit history
                $existingStallRental->rentalBills()
                    ->whereIn('status', ['pending', 'partial', 'overdue'])
                    ->update(['status' => 'cancelled']);

                $otherActiveRentals = StallRental::where('stall_id', $rentalApplication->stall_id)
                    ->where('rental_status', 'active')
                    ->where('rental_id', '!=', $existingStallRental->rental_id)
                    ->count();

                if ($otherActiveRentals === 0) {
                    $rentalApplication->stall()?->update(['status' => 'available']);
                }
            }

            // Mark application as rejected
            $rentalApplication->markAsRejected($auth->user_id, $validated['rejection_reason']);

            // Set stall to available if no other active rentals
            $otherActiveRentals = StallRental::where('stall_id', $rentalApplication->stall_id)
                ->where('rental_status', 'active')
                ->count();

            if ($otherActiveRentals === 0) {
                $rentalApplication->stall()?->update(['status' => 'available']);
            }
        });

        // Send notification to Vendor
        $vendorUser = $rentalApplication->vendor?->user;
        if ($vendorUser) {
            $stallNumber = $rentalApplication->stall?->stall_number ?? 'Stall';
            $notification = new ApplicationRejectedNotification($stallNumber, $validated['rejection_reason']);
            app(NotificationService::class)->send($notification, $vendorUser);
        }

        Log::info('Rental application rejected by supervisor', [
            'application_id' => $rentalApplication->application_id,
            'rejected_by' => $auth->user_id,
            'reason' => $validated['rejection_reason'],
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Application rejected successfully.',
            ]);
        }

        return back()->with('success', 'Application rejected successfully.');
    }
}
