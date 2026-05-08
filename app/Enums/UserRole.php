<?php

namespace App\Enums;

enum UserRole: string
{
    case VENDOR = 'vendor';
    case SUPERVISOR = 'market_supervisor';
    case REVENUE_CLERK_COLLECTOR = 'revenue_clerk_collector';
    case HEAD = 'head';
}
