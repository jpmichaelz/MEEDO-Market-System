<?php

namespace App\Notifications;

use App\Models\MaintenanceTicket;

class MaintenanceTicketStatusUpdatedNotification extends BaseNotification
{
    public function __construct(MaintenanceTicket $ticket)
    {
        $statusLabels = [
            'in_progress' => 'In Progress',
            'resolved' => 'Resolved',
            'cancelled' => 'Cancelled',
            'pending' => 'Pending Review',
        ];

        $statusText = $statusLabels[$ticket->status] ?? ucfirst($ticket->status);
        $stallNumber = $ticket->stall?->stall_number ?? 'Your stall';

        parent::__construct('maintenance_ticket_status_updated', [
            'title' => "Ticket {$ticket->ticket_number} Updated",
            'message' => "Your maintenance request for Stall {$stallNumber} is now marked as {$statusText}.",
            'icon' => $ticket->status === 'resolved' ? 'check-circle' : 'wrench',
            'origin_role' => 'market_supervisor',
            'priority' => $ticket->status === 'resolved' ? 'normal' : 'high',
            'url' => '/vendor/maintenance-tickets',
            'ticket_id' => $ticket->ticket_id,
            'ticket_number' => $ticket->ticket_number,
            'status' => $ticket->status,
        ]);
    }
}
