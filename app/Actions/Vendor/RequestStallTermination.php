<?php

namespace App\Actions\Vendor;

use App\Models\StallRental;
use App\Models\User;
use App\Notifications\TerminationRequestNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class RequestStallTermination
{
    /**
     * Submit a vendor termination request for a stall contract.
     *
     * @param StallRental $rental
     * @param User $requestedBy
     * @param string $reason
     * @param string|null $notes
     * @return StallRental
     * @throws \InvalidArgumentException|\Exception
     */
    public function execute(
        StallRental $rental,
        User $requestedBy,
        string $reason,
        ?string $notes = null
    ): StallRental {
        return DB::transaction(function () use ($rental, $requestedBy, $reason, $notes) {
            $rental = StallRental::lockForUpdate()->findOrFail($rental->rental_id);

            if (! $rental->canBeTerminated()) {
                throw new \InvalidArgumentException("Cannot request contract termination for a non-active rental.");
            }

            if ($rental->hasPendingTerminationRequest()) {
                throw new \InvalidArgumentException("A termination request is already pending review for this stall rental.");
            }

            $rental->update([
                'termination_request_status' => 'pending',
                'termination_requested_at' => now(),
                'termination_requested_by' => $requestedBy->user_id,
                'termination_reason' => $reason,
                'termination_notes' => $notes,
                'termination_request_rejection_reason' => null, // reset any previous rejection
            ]);

            // Notify supervisor assigned to vendor, or all market supervisors if unassigned
            $supervisorUser = $rental->vendor?->supervisor;
            if ($supervisorUser) {
                $supervisorUser->notify(new TerminationRequestNotification($rental));
            } else {
                $supervisors = User::where('role', 'market_supervisor')->get();
                foreach ($supervisors as $sup) {
                    $sup->notify(new TerminationRequestNotification($rental));
                }
            }

            Log::info("Vendor requested stall rental contract termination", [
                'rental_id' => $rental->rental_id,
                'vendor_id' => $rental->vendor_id,
                'requested_by' => $requestedBy->user_id,
                'reason' => $reason,
            ]);

            return $rental;
        });
    }
}
