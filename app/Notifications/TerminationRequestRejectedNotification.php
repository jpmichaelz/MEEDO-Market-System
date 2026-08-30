<?php

namespace App\Notifications;

use App\Models\StallRental;

class TerminationRequestRejectedNotification extends BaseNotification
{
    public function __construct(StallRental $rental, string $rejectionReason)
    {
        $stallNumber = $rental->stall?->stall_number ?? 'Stall';

        parent::__construct('termination_request_rejected', [
            'title' => 'Termination Request Rejected',
            'message' => "Your contract termination request for stall {$stallNumber} was rejected: {$rejectionReason}",
            'icon' => 'x-circle',
            'origin_role' => 'market_supervisor',
            'url' => '/vendor/mystall',
            'priority' => 'normal',
            'rental_id' => $rental->rental_id,
            'stall_number' => $stallNumber,
            'rejection_reason' => $rejectionReason,
        ]);
    }
}
