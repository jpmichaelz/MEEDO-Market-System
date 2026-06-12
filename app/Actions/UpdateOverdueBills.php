<?php

namespace App\Actions;

use App\Models\RentalBill;
use Illuminate\Support\Collection;

class UpdateOverdueBills
{
    /**
     * Check all pending bills and mark as overdue if due date has passed.
     *
     * @return Collection<int, RentalBill>
     */
    public function execute(): Collection
    {
        $today = now()->toDateString();

        $updatedBills = RentalBill::whereIn('status', ['pending', 'partial'])
            ->where('due_date', '<', $today)
            ->get();

        foreach ($updatedBills as $bill) {
            $bill->update([
                'status' => 'overdue',
            ]);
        }

        return $updatedBills;
    }
}
