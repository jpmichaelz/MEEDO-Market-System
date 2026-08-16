<?php

namespace App\Notifications;

class RaffleScheduledNotification extends BaseNotification
{
    public function __construct(string $stallNumber, string $scheduledAtFormatted)
    {
        parent::__construct('raffle_scheduled', [
            'title' => 'Stall Raffle Draw Scheduled',
            'message' => "A raffle draw for Stall {$stallNumber} has been scheduled for {$scheduledAtFormatted}.",
            'icon' => 'calendar',
            'priority' => 'high',
            'origin_role' => 'market_supervisor',
            'url' => '/vendor/dashboard',
        ]);
    }
}
