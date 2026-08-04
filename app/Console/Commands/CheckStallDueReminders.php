<?php

namespace App\Console\Commands;

use App\Models\RentalBill;
use App\Notifications\StallDueReminderNotification;
use App\Services\NotificationService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Notifications\DatabaseNotification;

class CheckStallDueReminders extends Command
{
    protected $signature = 'billing:check-due-reminders';

    protected $description = 'Check active stall rental bills due in 10 days or 5 days and send notifications';

    public function handle(NotificationService $notificationService): int
    {
        $this->info('🔍 Checking stall rental bill due reminders (10 days & 5 days)...');

        $today = Carbon::today();
        $target10Days = $today->copy()->addDays(10)->toDateString();
        $target5Days = $today->copy()->addDays(5)->toDateString();

        $bills10Days = RentalBill::whereIn('status', ['pending', 'partial'])
            ->whereDate('due_date', $target10Days)
            ->get();

        $bills5Days = RentalBill::whereIn('status', ['pending', 'partial'])
            ->whereDate('due_date', $target5Days)
            ->get();

        $this->sendReminders($bills10Days, 10, $notificationService);
        $this->sendReminders($bills5Days, 5, $notificationService);

        $this->info('✅ Due date reminders checked and sent.');

        return self::SUCCESS;
    }

    protected function sendReminders($bills, int $daysRemaining, NotificationService $notificationService): void
    {
        foreach ($bills as $bill) {
            $stallRental = $bill->stallRental;
            if (! $stallRental || ! $stallRental->vendor?->user) {
                continue;
            }

            $user = $stallRental->vendor->user;
            $stallNumber = $stallRental->stall?->stall_number ?? 'Stall';
            $amountDue = (float) ($bill->amount_due - $bill->amount_paid);

            // Simple daily deduplication: Check if reminder notification was already sent today for this user & threshold
            $alreadyNotifiedToday = DatabaseNotification::where('notifiable_id', $user->user_id)
                ->where('type', StallDueReminderNotification::class)
                ->whereDate('created_at', Carbon::today())
                ->where('data->days_remaining', $daysRemaining)
                ->exists();

            if ($alreadyNotifiedToday) {
                continue;
            }

            $notification = new StallDueReminderNotification($stallNumber, $amountDue, $daysRemaining);
            $notificationService->send($notification, $user);
        }
    }
}
