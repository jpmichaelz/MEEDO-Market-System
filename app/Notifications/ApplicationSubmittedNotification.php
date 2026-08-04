<?php

namespace App\Notifications;

class ApplicationSubmittedNotification extends BaseNotification
{
    public function __construct(string $vendorName, string $stallNumber)
    {
        parent::__construct('application_submitted', [
            'title' => 'New Rental Application Submitted',
            'message' => "{$vendorName} has submitted a rental application for Stall {$stallNumber}.",
            'icon' => 'user-plus',
            'origin_role' => 'vendor',
            'priority' => 'normal',
            'url' => '/market-supervisor/rental-applications',
        ]);
    }
}
