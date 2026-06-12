<?php

namespace App\Console\Commands;

use App\Actions\GenerateMonthlyRentBills;
use Illuminate\Console\Command;

class GenerateMonthlyBills extends Command
{
    protected $signature = 'billing:generate-monthly-bills {--month= : Optional specific billing month (format: Y-m-01)}';

    protected $description = 'Generate monthly rent bills for all active stall rentals';

    public function handle(GenerateMonthlyRentBills $action): int
    {
        $this->info('📄 Generating monthly rent bills...');
        $this->newLine();

        $billingMonth = $this->option('month');

        $generatedBills = $action->execute($billingMonth);

        if ($generatedBills->isEmpty()) {
            $this->info('ℹ️ No new bills generated. All active rentals already have bills for this month.');
            return self::SUCCESS;
        }

        $this->info("✅ Successfully generated {$generatedBills->count()} bill(s)!");
        $this->table(['Bill Number', 'Rental ID', 'Amount Due', 'Due Date'], $generatedBills->map(function ($bill) {
            return [
                $bill->bill_number,
                $bill->rental_id,
                '₱' . number_format($bill->amount_due, 2),
                $bill->due_date,
            ];
        }));

        return self::SUCCESS;
    }
}
