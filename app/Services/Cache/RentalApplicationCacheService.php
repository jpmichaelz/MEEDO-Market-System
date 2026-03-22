<?php

namespace App\Services\Cache;

use Illuminate\Support\Facades\Cache;
use App\Models\RentalApplication;

class ApplicationCacheService
{
    public function getAll()
    {
        return Cache::remember('applications.all', 120, function () {
            return RentalApplication::with(['vendor', 'stall'])->latest()->get();
        });
    }

    public function clear()
    {
        Cache::forget('applications.all');
    }
}