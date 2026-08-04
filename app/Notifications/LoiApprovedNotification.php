<?php

namespace App\Notifications;

class LoiApprovedNotification extends BaseNotification
{
    public function __construct(string $vendorName)
    {
        parent::__construct('loi_approved', [
            'title' => 'Letter of Intent Approved',
            'message' => "Congratulations {$vendorName}! Your Letter of Intent has been approved by the Market Supervisor.",
            'icon' => 'check-circle',
            'priority' => 'high',
            'origin_role' => 'market_supervisor',
            'url' => '/vendor/letter-of-intent',
        ]);
    }
}
