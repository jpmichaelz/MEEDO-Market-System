<?php

namespace App\Http\Controllers\MarketSupervisor\StallRental;

use App\Actions\MarketSupervisor\TerminateStallRental;
use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\TerminateStallRentalRequest;
use App\Models\StallRental;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;

class TerminateStallRentalController extends Controller
{
    /**
     * Terminate an active stall rental contract.
     */
    public function __invoke(
        TerminateStallRentalRequest $request,
        StallRental $rental,
        TerminateStallRental $action
    ) {
        // Enforce Policy authorization
        Gate::authorize('terminate', $rental);

        $validated = $request->validated();

        try {
            $action->execute(
                rental: $rental,
                terminatedBy: Auth::user(),
                reason: $validated['termination_reason'],
                notes: $validated['termination_notes'] ?? null,
                balanceOverride: (bool) ($validated['balance_override'] ?? false),
                balanceOverrideNotes: $validated['balance_override_notes'] ?? null
            );

            return back()->with('success', "Stall rental contract terminated successfully.");
        } catch (\InvalidArgumentException $e) {
            Log::warning("Termination failed validation", [
                'rental_id' => $rental->rental_id,
                'error' => $e->getMessage(),
            ]);

            return back()->with('error', $e->getMessage());
        } catch (\Exception $e) {
            Log::error("Error terminating stall rental contract", [
                'rental_id' => $rental->rental_id,
                'error' => $e->getMessage(),
            ]);

            return back()->with('error', "An unexpected error occurred while terminating the contract: " . $e->getMessage());
        }
    }
}
