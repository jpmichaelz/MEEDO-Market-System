<?php

namespace App\Actions;

use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Models\User;
use App\Observers\Logs\MarketSupervisorLogObserver;
use App\Services\HttpSmsService;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ApproveRentalApplicationAndCreateTenancy
{
    /**
     * Approve a rental application, set intended start date and security deposit due date,
     * reserve the stall, create pending stall rental, and auto-cancel competing applications.
     *
     * @return array{stallRental: StallRental}
     */
    public function execute(
        RentalApplication $application,
        User $reviewer,
        string $occupancyStartDate,
        ?string $notes = null
    ): array {
        $result = DB::transaction(function () use ($application, $reviewer, $occupancyStartDate, $notes) {
            // Refresh stall data to get latest status
            $application->load('stall', 'stallRental', 'vendor');
            $stall = $application->stall;

            // Check if stall is available or reserved/occupied
            $existingStallRental = $application->stallRental;

            Log::info('=== APPROVAL CHECK START ===', [
                'application_id' => $application->application_id,
                'stall_id' => $stall->stall_id,
                'stall_number' => $stall->stall_number,
                'stall_status' => $stall->status,
                'existing_stall_rental_id' => $existingStallRental?->rental_id,
                'existing_stall_rental_status' => $existingStallRental?->rental_status,
            ]);

            // Check 1: Is stall marked as occupied or reserved?
            if (in_array($stall->status, ['occupied', 'reserved', 'maintenance'])) {
                // Check if it's already reserved by THIS application
                if (! ($stall->status === 'reserved' && $existingStallRental && $existingStallRental->rental_status === 'pending')) {
                    Log::error('APPROVAL BLOCKED - Stall is occupied, reserved, or under maintenance!', [
                        'stall_status' => $stall->status,
                    ]);
                    throw new \Exception("Stall {$stall->stall_number} is currently {$stall->status}!");
                }
            }

            // Check 2: Does ANY other vendor have an active or pending rental for this stall?
            $otherActiveRentals = StallRental::where('stall_id', $stall->stall_id)
                ->whereIn('rental_status', ['active', 'pending'])
                ->when($existingStallRental, function ($query) use ($existingStallRental) {
                    return $query->where('rental_id', '!=', $existingStallRental->rental_id);
                })
                ->get();

            if ($otherActiveRentals->count() > 0) {
                Log::error('APPROVAL BLOCKED - Other active/pending rentals exist!', [
                    'other_rentals' => $otherActiveRentals->toArray(),
                ]);
                throw new \Exception("Stall {$stall->stall_number} already has an active or pending rental with another vendor!");
            }

            // Mark application as approved
            $application->markAsApproved($reviewer->user_id, $notes);

            // Check if approval is a manual override before scheduled raffle
            $wasRaffleScheduledInFuture = ! empty($application->scheduled_raffle_at) && now()->lt($application->scheduled_raffle_at);

            MarketSupervisorLogObserver::approvedRentalApplication(
                $application,
                $reviewer->user_id,
                $wasRaffleScheduledInFuture,
                $notes
            );

            $isReusable = $existingStallRental
                && $existingStallRental->rental_status === 'pending'
                && ! $existingStallRental->hasSecurityDepositPaid();

            if ($isReusable) {
                // Update existing pending stall rental with updated start date
                $stallRental = $existingStallRental;
                $stallRental->update([
                    'intended_start_date' => $occupancyStartDate,
                    'occupancy_start_date' => null,
                    'start_date' => $occupancyStartDate,
                    'end_date' => now()->parse($occupancyStartDate)->addMonth(),
                    'rental_status' => 'pending',
                    'security_deposit_due_at' => now()->addDays(7),
                    'monthly_rent' => $application->stall->rental_rate,
                    'total_amount' => $application->stall->rental_rate,
                    'current_balance' => $application->stall->rental_rate,
                ]);
            } else {
                // Create a new stall rental record in pending status for this approval cycle (awaiting deposit)
                $stallRental = StallRental::create([
                    'vendor_id' => $application->vendor_id,
                    'stall_id' => $application->stall_id,
                    'application_id' => $application->application_id,
                    'intended_start_date' => $occupancyStartDate,
                    'occupancy_start_date' => null,
                    'start_date' => $occupancyStartDate,
                    'end_date' => now()->parse($occupancyStartDate)->addMonth(),
                    'rental_status' => 'pending',
                    'security_deposit_due_at' => now()->addDays(7),
                    'monthly_rent' => $application->stall->rental_rate,
                    'total_amount' => $application->stall->rental_rate,
                    'current_balance' => $application->stall->rental_rate,
                ]);
            }

            // Update stall status to reserved (not occupied until security deposit paid)
            $application->stall()->update(['status' => 'reserved']);

            // Auto-cancel all other pending/under_review applications for this stall
            $competingApplications = RentalApplication::with('vendor')
                ->where('stall_id', $stall->stall_id)
                ->where('application_id', '!=', $application->application_id)
                ->whereIn('application_status', ['pending', 'under_review'])
                ->get();

            // Collect SMS payloads while still in the transaction so we have consistent data,
            // but send the actual HTTP requests AFTER the transaction commits.
            $pendingSmsList = new Collection;

            foreach ($competingApplications as $competingApp) {
                $wasRaffleScheduled = ! empty($competingApp->scheduled_raffle_at);
                $isRafflePassed = $wasRaffleScheduled && now()->gte($competingApp->scheduled_raffle_at);
                $selectionMethodText = $isRafflePassed ? 'via raffle' : 'by the Market Supervisor';

                $competingApp->update([
                    'application_status' => 'cancelled',
                    'reviewed_at' => now(),
                    'reviewed_by' => $reviewer->user_id,
                    'rejection_reason' => "Another applicant was selected {$selectionMethodText}.",
                ]);

                // Queue SMS payload for after-transaction dispatch
                if ($competingApp->vendor && $competingApp->vendor->contact_number) {
                    $losingName = $competingApp->vendor->first_name ?? $competingApp->vendor->full_name ?? 'Vendor';
                    $stallNum = $stall->stall_number;
                    $pendingSmsList->push([
                        'to' => $competingApp->vendor->contact_number,
                        'message' => "Hello {$losingName}, your rental application for Stall {$stallNum} at MEEDO Market System was not selected as another applicant was chosen {$selectionMethodText}. Thank you for applying.",
                    ]);
                }
            }

            return [
                'stallRental' => $stallRental,
                'pendingSmsList' => $pendingSmsList,
            ];
        });

        // Send cancellation SMS AFTER the transaction has committed successfully
        foreach ($result['pendingSmsList'] as $smsPayload) {
            try {
                app(HttpSmsService::class)->send($smsPayload['to'], $smsPayload['message']);
            } catch (\Exception $e) {
                Log::error('Failed sending cancellation SMS to losing vendor: '.$e->getMessage());
            }
        }

        return [
            'stallRental' => $result['stallRental'],
        ];
    }
}
