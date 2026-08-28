<?php

namespace App\Services\Cache;

use App\Models\Establishment;
use App\Models\Section;
use App\Services\StallService;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

class ReferenceDataCacheService
{
    // Cache for 24 hours as a safety net (even if observer fails)
    private const CACHE_TTL = 86400;

    public function getEstablishments()
    {
        return Cache::remember('reference.establishments', self::CACHE_TTL, function () {
            return Establishment::all();
        });
    }

    public function getSections()
    {
        return Cache::remember('reference.sections', self::CACHE_TTL, function () {
            return Section::all();
        });
    }

    public function getLocations()
    {
        // No caching needed - just return the hardcoded array directly
        return [
            'public_gymnasium' => 'Public Gymnasium',
            'lambago_cafe' => 'Lambago Cafe',
        ];
    }

    public function getStallsForMapping(): Collection
    {
        return Cache::remember('reference.stalls_mapping', self::CACHE_TTL, function () {
            return app(StallService::class)->getStallsForMapping();
        });
    }

    public function clearStallMapping(): void
    {
        Cache::forget('reference.stalls_mapping');
    }

    public function clear($type = null)
    {
        if ($type === 'establishments') {
            Cache::forget('reference.establishments');
        } elseif ($type === 'sections') {
            Cache::forget('reference.sections');
        } elseif ($type === 'stalls_mapping') {
            Cache::forget('reference.stalls_mapping');
        } else {
            Cache::forget('reference.establishments');
            Cache::forget('reference.sections');
            Cache::forget('reference.stalls_mapping');
        }
    }
}
