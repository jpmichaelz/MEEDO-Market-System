<?php

namespace App\Notifications;

use App\Models\MaintenanceTicket;

class MaintenanceTicketCreatedNotification extends BaseNotification
{
    public function __construct(MaintenanceTicket $ticket)
    {
        $stallNumber = $ticket->stall?->stall_number ?? 'Unknown';
        $vendorName = $ticket->vendor?->full_name ?? 'Vendor';
        $issueType = ucfirst(str_replace('_', ' ', $ticket->issue_type));

        parent::__construct('maintenance_ticket_created', [
            'title' => "Maintenance Incident Reported: {$ticket->ticket_number}",
            'message' => "{$vendorName} reported {$issueType} issue for Stall {$stallNumber} ({$ticket->title}).",
            'icon' => 'wrench',
            'origin_role' => 'vendor',
            'priority' => in_array($ticket->priority, ['high', 'urgent']) ? 'high' : 'normal',
            'url' => '/market-supervisor/maintenance-tickets',
            'ticket_id' => $ticket->ticket_id,
            'ticket_number' => $ticket->ticket_number,
        ]);
    }
}
