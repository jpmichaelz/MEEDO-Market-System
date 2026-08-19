<?php

namespace App\Console\Commands;

use App\Models\Vendor;
use App\Notifications\VendorNotification;
use App\Services\NotificationService;

use Illuminate\Console\Command;

class SendLoiReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'loi:send-reminders';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send LOI upload reminders to imported vendors whose deadline is approaching';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $vendors = Vendor::where('approval_status', 'pending')
            ->whereIn('record_source', ['walk_in_digital', 'imported_manual', 'imported_legacy'])
            ->whereNotNull('loi_required_by')
            ->where('loi_required_by', '<=', now()->addDays(3))
            ->get();

        $count = 0;
        foreach ($vendors as $vendor) {
            if ($vendor->user) {
                app(NotificationService::class)->send(
                    new VendorNotification(
                        'Letter of Intent Required',
                        'Your reserved stall requires a Letter of Intent submission. Please log in and upload your LOI to complete your onboarding.'
                    ),
                    $vendor->user
                );
                $count++;
            }
        }

        $this->info("Sent {$count} LOI reminders.");

        return Command::SUCCESS;
    }
}
