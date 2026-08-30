<?php

namespace App\Enums;

enum RentBillStatus: string
{
    case PENDING = 'pending';
    case OVERDUE = 'overdue';
    case PAID = 'paid';
    case PARTIAL = 'partial';
    case CANCELLED = 'cancelled';
}
