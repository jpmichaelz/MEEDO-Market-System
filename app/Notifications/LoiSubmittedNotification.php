<?php

namespace App\Notifications;

class LoiSubmittedNotification extends BaseNotification
{
    public function __construct(string $vendorName)
    {
        parent::__construct('loi_submitted', [
            'title' => 'New Letter of Intent Submitted',
            'message' => "{$vendorName} has submitted a new Letter of Intent for market supervisor review.",
            'icon' => 'file-text',
            'origin_role' => 'vendor',
            'priority' => 'normal',
            'url' => '/market-supervisor/rental-applications',
        ]);
    }
}
