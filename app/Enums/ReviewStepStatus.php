<?php

namespace App\Enums;

enum ReviewStepStatus: string
{
    case PENDING = 'pending';
    case APPROVED = 'approved';
    case LOCKED = 'locked';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Pending',
            self::APPROVED => 'Approved',
            self::LOCKED => 'Locked',
        };
    }
}
