<?php

namespace App\Enums;

enum RentalPaymentStatus: string
{
    case ACTIVE = 'active';
    case COMPLETED = 'completed';
    case VOIDED = 'voided';
}
