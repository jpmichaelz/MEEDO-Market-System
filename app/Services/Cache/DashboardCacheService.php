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
            $stallCounts = Stall::query()
                ->selectRaw('
                    COUNT(CASE WHEN status = "occupied" THEN 1 END) as occupied_count,
                    COUNT(CASE WHEN status = "available" THEN 1 END) as available_count
                ')
                ->first();

            return [
                'vendors' => Vendor::count(),
                'occupied' => (int) ($stallCounts?->occupied_count ?? 0),
                'available' => (int) ($stallCounts?->available_count ?? 0),
                'revenue' => (float) RentalPayment::where('status', '!=', RentalPaymentStatus::VOIDED)->sum('amount'),
            ];
        });
    }

    public function clear()
    {
        Cache::forget('dashboard.stats');
    }
}
