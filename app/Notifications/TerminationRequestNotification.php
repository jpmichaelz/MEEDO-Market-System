<?php

namespace App\Notifications;

use App\Models\StallRental;

class TerminationRequestNotification extends BaseNotification
{
    public function __construct(StallRental $rental)
    {
        $vendorName = $rental->vendor ? trim($rental->vendor->first_name.' '.$rental->vendor->last_name) : 'A vendor';
        $stallNumber = $rental->stall?->stall_number ?? 'Stall';

        parent::__construct('termination_request', [
            'title' => 'Stall Termination Request',
            'message' => "{$vendorName} has requested contract termination for stall {$stallNumber}.",
            'icon' => 'file-text',
            'origin_role' => 'vendor',
            'url' => "/market-supervisor/manage-vendors?viewVendorId={$rental->vendor_id}",
            'priority' => 'normal',
            'rental_id' => $rental->rental_id,
            'vendor_id' => $rental->vendor_id,
            'stall_number' => $stallNumber,
        ]);
    }
}
