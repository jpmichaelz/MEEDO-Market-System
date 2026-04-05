<?php

namespace App\Notifications;

use App\Enums\UserRole;
use App\Models\User;

class OrderCreatedNotification extends BaseNotification
{
    public function __construct(array $orderData)
    {
        parent::__construct('OrderCreated', $orderData);
    }

    protected function getTitle(): string
    {
        return 'New Order Created';
    }

    protected function getMessage(): string
    {
        $orderNumber = $this->data['order_number'] ?? 'Unknown';
        $customerName = $this->data['customer_name'] ?? 'Customer';

        return "Order #{$orderNumber} has been created by {$customerName}.";
    }

    protected function getIcon(): string
    {
        return 'shopping-cart';
    }

    protected function getUrl(): ?string
    {
        return isset($this->data['order_id']) ? "/orders/{$this->data['order_id']}" : null;
    }

    protected function getPriority(): string
    {
        return 'high';
    }

    public function shouldSend(User $user): bool
    {
        // Send to admins and market supervisors
        return in_array($user->role, [
            UserRole::HEAD,
            UserRole::SUPERVISOR,
        ]);
    }
}
