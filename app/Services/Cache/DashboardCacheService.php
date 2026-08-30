<?php

namespace App\Services\Cache;

use App\Enums\RentalPaymentStatus;
use App\Models\RentalPayment;
use App\Models\Stall;
use App\Models\Vendor;
use Illuminate\Support\Facades\Cache;

class DashboardCacheService
{
    public function getStats()
    {
        return Cache::remember('dashboard.stats', 300, function () {
            return [
                'vendors' => Vendor::count(),
                'occupied' => Stall::where('status', 'occupied')->count(),
                'available' => Stall::where('status', 'available')->count(),
                'revenue' => (float) RentalPayment::where('status', '!=', RentalPaymentStatus::VOIDED)->sum('amount'),
            ];
        });
    }

    public function clear()
    {
        Cache::forget('dashboard.stats');
    }
}
