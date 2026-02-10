<?php

namespace App\Enums;

enum UserRole: string
{
    case VENDOR = 'vendor';
    case SUPERVISOR = 'market_supervisor';
    case HEAD = 'head';
    case ACCOUNTANT = 'accountant_officer';
}