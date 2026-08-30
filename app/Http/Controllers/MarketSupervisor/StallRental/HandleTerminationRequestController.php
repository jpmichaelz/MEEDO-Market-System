<?php

namespace App\Http\Controllers\MarketSupervisor\StallRental;

use App\Actions\MarketSupervisor\TerminateStallRental;
use App\Http\Controllers\Controller;
use App\Models\StallRental;
use App\Notifications\TerminationRequestRejectedNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;

class HandleTerminationRequestController extends Controller
{
    /**
     * Handle (approve or reject) a vendor's stall termination request.
     */
    public function __invoke(
        Request $request,
        StallRental $rental,
        TerminateStallRental $terminateAction
    ) {
        Gate::authorize('handleTerminationRequest', $rental);

        $validated = $request->validate([
            'action' => ['required', 'string', 'in:approve,reject'],
            'rejection_reason' => ['required_if:action,reject', 'nullable', 'string', 'max:1000'],
            'balance_override' => ['nullable', 'boolean'],
            'balance_override_notes' => ['required_if:balance_override,true', 'nullable', 'string', 'max:1000'],
        ]);

        try {
            if ($validated['action'] === 'approve') {
                $terminateAction->execute(
                    rental: $rental,
                    terminatedBy: Auth::user(),
                    reason: $rental->termination_reason ?? 'voluntary',
                    notes: $rental->termination_notes,
                    balanceOverride: (bool) ($validated['balance_override'] ?? false),
                    balanceOverrideNotes: $validated['balance_override_notes'] ?? null
                );

                return back()->with('success', "Vendor's contract termination request approved.");
            } else {
                // Reject request
                $rental->update([
                    'termination_request_status' => 'rejected',
                    'termination_request_rejection_reason' => $validated['rejection_reason'],
                ]);

                // Notify vendor
                $vendorUser = $rental->terminationRequestedByUser ?? $rental->vendor?->user;
                if ($vendorUser) {
                    $vendorUser->notify(new TerminationRequestRejectedNotification($rental, $validated['rejection_reason']));
                }

                Log::info("Vendor's termination request rejected", [
                    'rental_id' => $rental->rental_id,
                    'vendor_id' => $rental->vendor_id,
                    'rejected_by' => Auth::user()->user_id,
                ]);

                return back()->with('success', 'Termination request rejected.');
            }
        } catch (\InvalidArgumentException $e) {
            return back()->with('error', $e->getMessage());
        } catch (\Exception $e) {
            Log::error('Error handling termination request', [
                'rental_id' => $rental->rental_id,
                'error' => $e->getMessage(),
            ]);

            return back()->with('error', 'Failed to process request: '.$e->getMessage());
        }
    }
}
