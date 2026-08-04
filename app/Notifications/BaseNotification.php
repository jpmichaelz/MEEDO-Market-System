<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class BaseNotification extends Notification
{
    use Queueable;

    protected string $type;

    protected array $data;

    public function __construct(string $type, array $data = [])
    {
        $this->type = $type;
        $this->data = $data;
    }

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        return array_merge([
            'type' => $this->type,
            'origin_role' => $this->getOriginRole(),
        ], $this->data, [
            'title' => $this->getTitle(),
            'message' => $this->getMessage(),
            'icon' => $this->getIcon(),
            'url' => $this->getUrl(),
            'priority' => $this->getPriority(),
        ]);
    }

    protected function getOriginRole(): ?string
    {
        return $this->data['origin_role'] ?? null;
    }

    protected function getTitle(): string
    {
        return $this->data['title'] ?? 'Notification';
    }

    protected function getMessage(): string
    {
        return $this->data['message'] ?? 'You have a new notification.';
    }

    protected function getIcon(): string
    {
        return $this->data['icon'] ?? 'bell';
    }

    protected function getUrl(): ?string
    {
        return $this->data['url'] ?? null;
    }

    protected function getPriority(): string
    {
        return $this->data['priority'] ?? 'normal';
    }

    public function getType(): string
    {
        return $this->type;
    }
}
