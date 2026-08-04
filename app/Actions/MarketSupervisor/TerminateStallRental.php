<?php

namespace App\Actions\MarketSupervisor;

use App\Models\StallRental;
use App\Models\User;
use App\Notifications\ContractTerminatedNotification;
use App\Observers\Logs\MarketSupervisorLogObserver;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class TerminateStallRental
{
    /**
     * Terminate an active stall rental.
     *
     * @param  User  $terminatedBy  Market Supervisor or Head
     * @param  string  $reason  voluntary|non_payment|violation|business_closure|other
     * @param  string|null  $notes  Additional notes
     * @param  bool  $balanceOverride  Whether supervisor overrides unpaid balance requirement
     * @param  string|null  $balanceOverrideNotes  Justification if overriding unpaid balance
     *
     * @throws \InvalidArgumentException|\Exception
     */
    public function execute(
        StallRental $rental,
        User $terminatedBy,
        string $reason,
        ?string $notes = null,
        bool $balanceOverride = false,
        ?string $balanceOverrideNotes = null
    ): StallRental {
        return DB::transaction(function () use (
            $rental,
            $terminatedBy,
            $reason,
            $notes,
            $balanceOverride,
            $balanceOverrideNotes
        ) {
            // Lock row for concurrency safety
            $rental = StallRental::lockForUpdate()->findOrFail($rental->rental_id);

            if (! $rental->canBeTerminated()) {
                throw new \InvalidArgumentException("Rental #{$rental->rental_id} cannot be terminated because it is not active.");
            }

            // Check outstanding balance unless supervisor explicitly overrode it
            $outstandingBalance = $rental->calculateOutstandingBalance();
            if ($outstandingBalance > 0 && ! $balanceOverride) {
                throw new \InvalidArgumentException(
                    "Cannot terminate stall contract: Stall {$rental->stall->stall_number} has an unpaid balance of ₱".number_format($outstandingBalance, 2).'. Clear the balance or provide an override justification.'
                );
            }

            if ($balanceOverride && empty(trim((string) $balanceOverrideNotes))) {
                throw new \InvalidArgumentException('Override justification notes are required when overriding an unpaid balance.');
            }

            // Update rental record to terminated
            $rental->update([
                'rental_status' => 'terminated',
                'end_date' => now()->subSecond(),
                'terminated_at' => now(),
                'termination_reason' => $reason,
                'termination_notes' => $notes,
                'terminated_by' => $terminatedBy->user_id,
                'termination_request_status' => $rental->hasPendingTerminationRequest() ? 'approved' : $rental->termination_request_status,
                'balance_override' => $balanceOverride,
                'balance_override_notes' => $balanceOverrideNotes,
            ]);

            // Note: StallRentalObserver automatically triggers when rental_status changes to non-active,
            // which sets stall.status = 'available' if no other active rentals exist for the stall.

            // Log activity in ActivityLog / Archive
            MarketSupervisorLogObserver::terminatedStallRental($rental, $terminatedBy->user_id);

            // Send notification to vendor (+ Head) if vendor has a user account
            $vendorUser = $rental->vendor?->user;
            if ($vendorUser) {
                app(NotificationService::class)->send(
                    new ContractTerminatedNotification($rental),
                    $vendorUser
                );
            }

            Log::info('Stall rental contract terminated', [
                'rental_id' => $rental->rental_id,
                'stall_id' => $rental->stall_id,
                'vendor_id' => $rental->vendor_id,
                'terminated_by' => $terminatedBy->user_id,
                'reason' => $reason,
                'balance_override' => $balanceOverride,
            ]);

            return $rental;
        });
    }
}
