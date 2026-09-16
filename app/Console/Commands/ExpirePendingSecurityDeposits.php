<?php

namespace App\Console\Commands;

use App\Models\StallRental;
use App\Services\HttpSmsService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ExpirePendingSecurityDeposits extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'stalls:expire-pending-deposits';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Expire approved stall rental applications where security deposit was not paid within 5 days';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Checking for expired pending security deposits...');

        $expiredRentals = StallRental::with(['stall', 'vendor', 'rentalApplication'])
            ->where('rental_status', 'pending')
            ->whereNotNull('security_deposit_due_at')
            ->where('security_deposit_due_at', '<', now())
            ->get();

        if ($expiredRentals->isEmpty()) {
            $this->info('No expired pending security deposits found.');

            return self::SUCCESS;
        }

        $count = 0;

        foreach ($expiredRentals as $rental) {
            try {
                $smsPayload = null;

                DB::transaction(function () use ($rental, &$smsPayload) {
                    $stall = $rental->stall;
                    $application = $rental->rentalApplication;

                    // 1. Update RentalApplication to rejected
                    if ($application) {
                        $application->update([
                            'application_status' => 'rejected',
                            'rejection_reason' => 'Security deposit was not paid within the required 5-day window.',
                            'reviewed_at' => now(),
                        ]);
                    }

                    // 2. Update StallRental to terminated with deposit_expired reason (not a contract breach)
                    $rental->update([
                        'rental_status' => 'terminated',
                        'termination_reason' => 'deposit_expired',
                        'terminated_at' => now(),
                        'termination_notes' => 'Auto-expired after 5 days without security deposit payment.',
                    ]);

                    // 3. Reset Stall status to available if no other active/reserved rental exists
                    if ($stall) {
                        $otherRentals = StallRental::where('stall_id', $stall->stall_id)
                            ->whereIn('rental_status', ['active', 'pending'])
                            ->where('rental_id', '!=', $rental->rental_id)
                            ->count();

                        if ($otherRentals === 0) {
                            $stall->update(['status' => 'available']);
                        }
                    }

                    // 4. Collect SMS payload to send AFTER the transaction commits
                    $vendor = $rental->vendor;
                    if ($vendor && $vendor->contact_number) {
                        $vendorName = $vendor->first_name ?? $vendor->full_name ?? 'Vendor';
                        $stallNum = $stall?->stall_number ?? 'assigned stall';
                        $smsPayload = [
                            'to' => $vendor->contact_number,
                            'message' => "Hello {$vendorName}, your approval for Stall {$stallNum} at MEEDO Market System has expired because the security deposit was not paid within 5 days. The stall is now available for re-application.",
                        ];
                    }
                });

                // Send SMS AFTER transaction has committed
                if ($smsPayload) {
                    try {
                        app(HttpSmsService::class)->send($smsPayload['to'], $smsPayload['message']);
                    } catch (\Exception $e) {
                        Log::error('Failed to send deposit expiry SMS to vendor: '.$e->getMessage());
                    }
                }

                $count++;
                $this->info("Expired rental ID {$rental->rental_id} for stall {$rental->stall?->stall_number}");
            } catch (\Exception $e) {
                Log::error("Failed expiring deposit for rental ID {$rental->rental_id}: {$e->getMessage()}");
                $this->error("Failed expiring rental ID {$rental->rental_id}: {$e->getMessage()}");
            }
        }

        $this->info("Successfully processed {$count} expired security deposit(s).");

        return self::SUCCESS;
    }
}
