<?php

namespace App\Notifications;

class TenancyCreatedRccNotification extends BaseNotification
{
    public function __construct(string $vendorName, string $stallNumber, float $amount)
    {
        $amountFormatted = number_format($amount, 2);

        parent::__construct('tenancy_created_rcc', [
            'title' => 'Security Deposit Pending',
            'message' => "{$vendorName} has been approved for Stall {$stallNumber}. Security deposit of ₱{$amountFormatted} is due for collection.",
            'icon' => 'receipt',
            'origin_role' => 'market_supervisor',
            'priority' => 'high',
            'url' => '/rcc/payment-transaction',
        ]);
    }
}
