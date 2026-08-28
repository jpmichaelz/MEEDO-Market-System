<?php

namespace App\Notifications;

class SecurityDepositReceivedNotification extends BaseNotification
{
    public function __construct(string $vendorName, string $stallNumber, float $amount)
    {
        $amountFormatted = number_format($amount, 2);

        parent::__construct('security_deposit_received', [
            'title' => 'Security Deposit Paid',
            'message' => "{$vendorName} has paid the security deposit of ₱{$amountFormatted} for Stall {$stallNumber}. Tenancy is now active.",
            'icon' => 'check-circle',
            'origin_role' => 'rcc',
            'priority' => 'normal',
            'url' => '/market-supervisor/manage-vendors',
        ]);
    }
}
