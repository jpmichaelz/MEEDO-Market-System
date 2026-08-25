<?php

namespace App\Actions;

use App\Models\RentalBill;
use App\Models\StallRental;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class GenerateMonthlyRentBills
{
    /**
     * Generate monthly rent bills for all active stall rentals.
     *
     * @param  string|null  $billingMonth  Optional specific billing month (format: Y-m-01)
     * @return Collection<int, RentalBill>
     */
    public function execute(?string $billingMonth = null): Collection
    {
        $billingDate = $billingMonth ? now()->parse($billingMonth) : now()->format('Y-m-01');

        return DB::transaction(function () use ($billingDate) {
            $generatedBills = collect();

            // Get all active stall rentals that don't have a bill for this billing month yet
            $activeRentals = StallRental::where('rental_status', 'active')
                ->whereDoesntHave('rentalBills', function ($query) use ($billingDate) {
                    $query->where('billing_month', $billingDate);
                })
                ->get();

            foreach ($activeRentals as $rental) {
                $bill = $this->generateBillForRental($rental, $billingDate);
                $generatedBills->push($bill);
            }

            return $generatedBills;
        });
    }

    /**
     * Generate a bill for a specific stall rental.
     */
    protected function generateBillForRental(
        StallRental $rental,
        string $billingMonth
    ): RentalBill {
        $occupancyDate = now()->parse($rental->occupancy_start_date);
        $billingDateParsed = now()->parse($billingMonth);

        // Calculate due date: same day as occupancy start date, but in the billing month
        $dueDate = $billingDateParsed->setDay($occupancyDate->day);

        // If the day doesn't exist in the month (e.g., Feb 30), use the last day of the month
        if ($dueDate->month !== $billingDateParsed->month) {
            $dueDate = $billingDateParsed->endOfMonth();
        }

        $billNumber = 'BILL-'.$rental->rental_id.'-'.now()->format('YmdHis');

        $bill = RentalBill::create([
            'rental_id' => $rental->rental_id,
            'bill_number' => $billNumber,
            'billing_month' => $billingMonth,
            'due_date' => $dueDate,
            'amount_due' => $rental->monthly_rent,
            'amount_paid' => 0,
            'status' => 'pending',
        ]);

        // Update last bill generated date and current balance on stall rental
        $rental->refresh();
        $rental->update([
            'last_bill_generated_date' => $billingMonth,
            'current_balance' => $rental->calculateOutstandingBalance(),
        ]);

        return $bill;
    }
}
