<?php

namespace App\Notifications;

class PaymentOverdueNotification extends BaseNotification
{
    public function __construct(string $vendorName, string $stallNumber, float $amountDue)
    {
        $amountFormatted = number_format($amountDue, 2);

        parent::__construct('payment_overdue', [
            'title' => 'Payment Overdue Notice',
            'message' => "Payment of ₱{$amountFormatted} for Stall {$stallNumber} ({$vendorName}) is now overdue.",
            'icon' => 'alert-triangle',
            'origin_role' => 'rcc',
            'priority' => 'high',
            'url' => '/vendor/payment-history',
        ]);
    }
}
