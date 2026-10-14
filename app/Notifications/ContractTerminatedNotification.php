<?php

namespace App\Notifications;

use App\Models\StallRental;

class ContractTerminatedNotification extends BaseNotification
{
    public function __construct(StallRental $rental)
    {
        $stallNumber = $rental->stall?->stall_number ?? 'Stall';
        $reasonFormatted = ucfirst(str_replace('_', ' ', $rental->termination_reason ?? 'voluntary'));

        parent::__construct('contract_terminated', [
            'title' => 'Stall Contract Terminated',
            'message' => "Your rental contract for stall {$stallNumber} has been terminated (Reason: {$reasonFormatted}).",
            'icon' => 'alert-triangle',
            'origin_role' => 'market_supervisor',
            'url' => '/vendor/mystall',
            'priority' => 'high',
            'rental_id' => $rental->rental_id,
            'stall_number' => $stallNumber,
            'termination_reason' => $rental->termination_reason,
        ]);
    }
}
