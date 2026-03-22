<?php

namespace App\Services\Cache;

use Illuminate\Support\Facades\Cache;
use App\Models\Stall;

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