<?php

namespace App\Http\Controllers\Vendor\StallRental;

use App\Actions\Vendor\RequestStallTermination;
use App\Http\Controllers\Controller;
use App\Http\Requests\VendorRequest\RequestTerminationRequest;
use App\Models\StallRental;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;

class RequestTerminationController extends Controller
{
    /**
     * Submit a request to terminate a stall contract.
     */
    public function __invoke(
        RequestTerminationRequest $request,
        StallRental $rental,
        RequestStallTermination $action
    ) {
        Gate::authorize('requestTermination', $rental);

        $validated = $request->validated();

        try {
            $action->execute(
                rental: $rental,
                requestedBy: Auth::user(),
                reason: $validated['termination_reason'],
                notes: $validated['termination_notes'] ?? null
            );

            return back()->with('success', "Termination request submitted successfully. Market Supervisor will review your request.");
        } catch (\InvalidArgumentException $e) {
            return back()->with('error', $e->getMessage());
        } catch (\Exception $e) {
            Log::error("Error submitting termination request", [
                'rental_id' => $rental->rental_id,
                'error' => $e->getMessage(),
            ]);

            return back()->with('error', "Failed to submit request: " . $e->getMessage());
        }
    }
}
