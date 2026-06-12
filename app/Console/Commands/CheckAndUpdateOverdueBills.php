<?php

namespace App\Console\Commands;

use App\Actions\UpdateOverdueBills;
use Illuminate\Console\Command;

class CheckAndUpdateOverdueBills extends Command
{
    protected $signature = 'billing:update-overdue-bills';

    protected $description = 'Check all pending/partial bills and mark them as overdue if due date has passed';

    public function handle(UpdateOverdueBills $action): int
    {
        $this->info('🔍 Checking for overdue bills...');
        $this->newLine();

        $updatedBills = $action->execute();

        if ($updatedBills->isEmpty()) {
            $this->info('ℹ️ No overdue bills found.');
            return self::SUCCESS;
        }

        $this->info("⚠️ Marked {$updatedBills->count()} bill(s) as overdue!");
        $this->table(['Bill Number', 'Rental ID', 'Due Date', 'Amount Due'], $updatedBills->map(function ($bill) {
            return [
                $bill->bill_number,
                $bill->rental_id,
                $bill->due_date,
                '₱' . number_format($bill->amount_due, 2),
            ];
        }));

        return self::SUCCESS;
    }
}
