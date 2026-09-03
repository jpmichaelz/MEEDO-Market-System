<?php

namespace App\Notifications;

class VendorSecurityDepositPaidNotification extends BaseNotification
{
    public function __construct(string $stallNumber, float $amount)
    {
        $amountFormatted = number_format($amount, 2);

        parent::__construct('security_deposit_received', [
            'title' => 'Security Deposit Confirmed',
            'message' => "Your security deposit payment of ₱{$amountFormatted} for Stall {$stallNumber} has been verified. Your stall tenancy is now officially active!",
            'icon' => 'check-circle',
            'origin_role' => 'rcc',
            'priority' => 'normal',
            'url' => '/vendor/mystall',
        ]);
    }
}
