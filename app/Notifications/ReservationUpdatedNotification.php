<?php

namespace App\Notifications;

use App\Models\User;
use App\Enums\UserRole;

class ReservationUpdatedNotification extends BaseNotification
{
    public function __construct(array $reservationData)
    {
        parent::__construct('ReservationUpdated', $reservationData);
    }

    protected function getTitle(): string
    {
        return "Reservation Updated";
    }

    protected function getMessage(): string
    {
        $stallNumber = $this->data['stall_number'] ?? 'Unknown';
        $status = $this->data['status'] ?? 'updated';
        $vendorName = $this->data['vendor_name'] ?? 'Vendor';
        
        return "Reservation for Stall #{$stallNumber} has been {$status} by {$vendorName}.";
    }

    protected function getIcon(): string
    {
        return 'calendar';
    }

    protected function getUrl(): ?string
    {
        return isset($this->data['reservation_id']) ? "/reservations/{$this->data['reservation_id']}" : null;
    }

    protected function getPriority(): string
    {
        return 'normal';
    }

    public function shouldSend(User $user): bool
    {
        // Send to market supervisors and revenue clerks
        return in_array($user->role, [
            UserRole::SUPERVISOR,
            UserRole::REVENUE_CLERK_COLLECTOR,
            UserRole::HEAD,
        ]);
    }
}
