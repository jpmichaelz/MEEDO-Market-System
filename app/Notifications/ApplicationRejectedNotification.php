<?php

namespace App\Notifications;

class ApplicationRejectedNotification extends BaseNotification
{
    public function __construct(string $stallNumber, string $reason)
    {
        parent::__construct('application_rejected', [
            'title' => 'Rental Application Rejected',
            'message' => "Your rental application for Stall {$stallNumber} was rejected by the Market Supervisor. Reason: {$reason}",
            'icon' => 'x-circle',
            'origin_role' => 'market_supervisor',
            'priority' => 'high',
            'url' => '/vendor/dashboard',
            'stall_number' => $stallNumber,
            'rejection_reason' => $reason,
        ]);
    }
}
