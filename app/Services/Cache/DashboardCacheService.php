<?php

namespace App\Services\Cache;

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
                'occupied' => Stall::whereHas('stallRentals', function ($query) {
                    $query->where('rental_status', 'active')
                        ->orWhere('payment_status', 'paid');
                })->count(),
                'available' => Stall::where('status', 'available')->count(),
                'revenue' => RentalPayment::sum('amount'),
            ];
        });
    }

    public function clear()
    {
        Cache::forget('dashboard.stats');
    }
}
