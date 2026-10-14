<?php

namespace App\Notifications;

class PaymentReceivedNotification extends BaseNotification
{
    public function __construct(string $stallNumber, float $amount)
    {
        $amountFormatted = number_format($amount, 2);

        parent::__construct('payment_received', [
            'title' => 'Payment Received',
            'message' => "Your rental payment of ₱{$amountFormatted} for Stall {$stallNumber} has been received and verified.",
            'icon' => 'check-circle',
            'origin_role' => 'rcc',
            'priority' => 'normal',
            'url' => '/vendor/payment-history',
        ]);
    }
}
