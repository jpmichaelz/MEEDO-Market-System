<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class VendorRejectedAlert extends Notification
{
    use Queueable;

    public $vendorName;
    public $reason;

    /**
     * Create a new notification instance.
     */
    public function __construct($vendorName, $reason = '')
    {
        $this->vendorName = $vendorName;
        $this->reason = $reason;
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title'   => 'Letter of Intent Rejected',
            'message' => "Sorry {$this->vendorName}, your letter of intent has been rejected. Reason: {$this->reason}",
            'type'    => 'error',
        ];
    }
}
