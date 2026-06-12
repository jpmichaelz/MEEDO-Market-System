<?php

namespace App\Actions;

use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\StallRental;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ApproveRentalApplicationAndCreateTenancy
{
    /**
     * Approve a rental application, set occupancy start date, create stall rental, and generate first bill.
     *
     * @param  RentalApplication  $application
     * @param  User  $reviewer
     * @param  string  $occupancyStartDate
     * @param  string|null  $notes
     * @return array{stallRental: StallRental, firstBill: RentalBill}
     */
    public function execute(
        RentalApplication $application,
        User $reviewer,
        string $occupancyStartDate,
        ?string $notes = null
    ): array {
        return DB::transaction(function () use ($application, $reviewer, $occupancyStartDate, $notes) {
            // Mark application as approved
            $application->markAsApproved($reviewer->user_id, $notes);

            // Create stall rental record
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

        $billNumber = 'BILL-' . $stallRental->rental_id . '-' . now()->format('YmdHis');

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
