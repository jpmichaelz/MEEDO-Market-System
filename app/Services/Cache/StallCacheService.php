<?php

namespace App\Services\Cache;

use App\Models\Stall;
use Illuminate\Support\Facades\Cache;

class StallCacheService
{
    public function getAllStalls()
    {
        return Cache::remember('stalls.all', 300, function () {
            return Stall::with('section')->get();
        });
    }

    public function clear()
    {
        Cache::forget('stalls.all');
    }
}
