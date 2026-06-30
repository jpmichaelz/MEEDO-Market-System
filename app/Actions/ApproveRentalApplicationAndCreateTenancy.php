<?php

namespace App\Actions;

use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\StallRental;
use App\Models\User;
use App\Observers\Logs\MarketSupervisorLogObserver;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ApproveRentalApplicationAndCreateTenancy
{
    /**
     * Approve a rental application, set occupancy start date, create stall rental, and generate first bill.
     *
     * @return array{stallRental: StallRental, firstBill: RentalBill}
     */
    public function execute(
        RentalApplication $application,
        User $reviewer,
        string $occupancyStartDate,
        ?string $notes = null
    ): array {
        return DB::transaction(function () use ($application, $reviewer, $occupancyStartDate, $notes) {
            // Refresh stall data to get latest status
            $application->load('stall', 'stallRental');
            $stall = $application->stall;

            // Check if stall is available
            $existingStallRental = $application->stallRental;

            // Debug logging to see what's happening
            Log::info('=== APPROVAL CHECK START ===', [
                'application_id' => $application->application_id,
                'stall_id' => $stall->stall_id,
                'stall_number' => $stall->stall_number,
                'stall_status' => $stall->status,
                'existing_stall_rental_id' => $existingStallRental?->rental_id,
                'existing_stall_rental_status' => $existingStallRental?->rental_status,
            ]);

            // Check 1: Is stall marked as occupied?
            $isStallOccupied = $stall->status === 'occupied';
            Log::info('Check 1 - Stall occupied:', ['result' => $isStallOccupied]);

            // Check 2: Does ANY other vendor have an active rental for this stall?
            $otherActiveRentals = StallRental::where('stall_id', $stall->stall_id)
                ->where('rental_status', 'active')
                ->when($existingStallRental, function ($query) use ($existingStallRental) {
                    return $query->where('rental_id', '!=', $existingStallRental->rental_id);
                })
                ->get();

            $hasOtherActiveRental = $otherActiveRentals->count() > 0;
            Log::info('Check 2 - Other active rentals:', [
                'count' => $otherActiveRentals->count(),
                'rentals' => $otherActiveRentals->map(function ($r) {
                    return [
                        'rental_id' => $r->rental_id,
                        'vendor_id' => $r->vendor_id,
                        'status' => $r->rental_status,
                    ];
                })->toArray(),
            ]);

            if ($isStallOccupied || $hasOtherActiveRental) {
                Log::error('APPROVAL BLOCKED - Stall is occupied!', [
                    'is_stall_occupied' => $isStallOccupied,
                    'has_other_active_rental' => $hasOtherActiveRental,
                    'other_rentals' => $otherActiveRentals->toArray(),
                ]);
                throw new \Exception("Stall {$stall->stall_number} is currently occupied by another vendor!");
            }

            // Mark application as approved
            $application->markAsApproved($reviewer->user_id, $notes);

            MarketSupervisorLogObserver::approvedRentalApplication($application, $reviewer->user_id);

            if ($existingStallRental) {
                // Reactivate the existing stall rental
                $stallRental = $existingStallRental;
                $stallRental->update([
                    'occupancy_start_date' => $occupancyStartDate,
                    'start_date' => $occupancyStartDate,
                    'end_date' => now()->parse($occupancyStartDate)->addMonth(),
                    'rental_status' => 'active',
                    'monthly_rent' => $application->stall->rental_rate,
                    'total_amount' => $application->stall->rental_rate,
                    'current_balance' => $application->stall->rental_rate,
                ]);
            } else {
                // Create a new stall rental record if none exists
                $stallRental = StallRental::create([
                    'vendor_id' => $application->vendor_id,
                    'stall_id' => $application->stall_id,
                    'application_id' => $application->application_id,
                    'occupancy_start_date' => $occupancyStartDate,
                    'start_date' => $occupancyStartDate,
                    'end_date' => now()->parse($occupancyStartDate)->addMonth(),
                    'rental_status' => 'active',
                    'monthly_rent' => $application->stall->rental_rate,
                    'total_amount' => $application->stall->rental_rate,
                    'current_balance' => $application->stall->rental_rate,
                ]);
            }

            // Update stall status to occupied
            $application->stall()->update(['status' => 'occupied']);

            // Generate first rental bill
            $firstBill = $this->generateFirstBill($stallRental);

            return [
                'stallRental' => $stallRental,
                'firstBill' => $firstBill,
            ];
        });
    }

    /**
     * Generate the first rental bill for a new tenancy.
     */
    protected function generateFirstBill(StallRental $stallRental): RentalBill
    {
        $occupancyDate = now()->parse($stallRental->occupancy_start_date);
        $billingMonth = $occupancyDate->addMonth()->format('Y-m-01');
        $dueDate = now()->parse($stallRental->occupancy_start_date)->addMonth();

        $billNumber = 'BILL-'.$stallRental->rental_id.'-'.now()->format('YmdHis');

        $bill = RentalBill::create([
            'rental_id' => $stallRental->rental_id,
            'bill_number' => $billNumber,
            'billing_month' => $billingMonth,
            'due_date' => $dueDate,
            'amount_due' => $stallRental->monthly_rent,
            'amount_paid' => 0,
            'status' => 'pending',
        ]);

        // Update last bill generated date on stall rental
        $stallRental->update([
            'last_bill_generated_date' => $billingMonth,
        ]);

        return $bill;
    }
}
