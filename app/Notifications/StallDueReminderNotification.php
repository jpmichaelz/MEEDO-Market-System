<?php

namespace App\Notifications;

class StallDueReminderNotification extends BaseNotification
{
    public function __construct(string $stallNumber, float $amount, int $daysRemaining)
    {
        $amountFormatted = number_format($amount, 2);

        parent::__construct('stall_due_reminder', [
            'title' => 'Stall Payment Due Reminder',
            'message' => "Your monthly rental payment of ₱{$amountFormatted} for Stall {$stallNumber} is due in {$daysRemaining} day(s).",
            'icon' => 'clock',
            'origin_role' => 'rcc',
            'priority' => 'normal',
            'url' => '/vendor/payment-history',
            'days_remaining' => $daysRemaining,
        ]);
    }
}
