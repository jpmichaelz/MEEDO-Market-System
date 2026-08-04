<?php

namespace App\Notifications;

class ApplicationApprovedNotification extends BaseNotification
{
    public function __construct(string $vendorName, string $stallNumber)
    {
        parent::__construct('application_approved', [
            'title' => 'Rental Application Approved',
            'message' => "Congratulations {$vendorName}! Your rental application for Stall {$stallNumber} has been approved.",
            'icon' => 'check-circle',
            'priority' => 'high',
            'origin_role' => 'market_supervisor',
            'url' => '/vendor/rental-applications',
        ]);
    }
}
