<?php

namespace App\Actions;

use App\Models\RentalBill;
use App\Models\User;
use App\Notifications\PaymentOverdueNotification;
use App\Services\NotificationService;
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

        $notificationService = app(NotificationService::class);

        foreach ($updatedBills as $bill) {
            $bill->update([
                'status' => 'overdue',
            ]);

            $stallRental = $bill->stallRental;
            if (! $stallRental) {
                continue;
            }

            $vendor = $stallRental->vendor;
            $vendorName = $vendor?->full_name ?? 'Vendor';
            $stallNumber = $stallRental->stall?->stall_number ?? 'Stall';
            $amountDue = (float) ($bill->amount_due - $bill->amount_paid);

            $notification = new PaymentOverdueNotification(
                $vendorName,
                $stallNumber,
                $amountDue
            );

            // Collect all target recipients (Vendor + All Supervisors + All RCC)
            $recipients = collect();

            if ($vendor?->user) {
                $recipients->push($vendor->user);
            }

            $supervisors = User::where('role', 'market_supervisor')->get();
            $rccUsers = User::where('role', 'revenue_clerk_collector')->get();

            $allRecipients = $recipients->concat($supervisors)->concat($rccUsers);

            $notificationService->send($notification, $allRecipients);
        }

        return $updatedBills;
    }
}
