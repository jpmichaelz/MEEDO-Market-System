<?php

namespace App\Notifications;

use App\Models\User;
use App\Enums\UserRole;

class SystemAlertNotification extends BaseNotification
{
    public function __construct(array $alertData)
    {
        parent::__construct('SystemAlert', $alertData);
    }

    protected function getTitle(): string
    {
        return $this->data['title'] ?? "System Alert";
    }

    protected function getMessage(): string
    {
        return $this->data['message'] ?? "A system alert has been generated.";
    }

    protected function getIcon(): string
    {
        return $this->data['icon'] ?? 'alert-triangle';
    }

    protected function getUrl(): ?string
    {
        return $this->data['url'] ?? null;
    }

    protected function getPriority(): string
    {
        return $this->data['priority'] ?? 'high';
    }

    public function shouldSend(User $user): bool
    {
        // System alerts go to all roles, but can be filtered by target_roles
        if (isset($this->data['target_roles'])) {
            return in_array($user->role, $this->data['target_roles']);
        }
        
        return true;
    }
}
