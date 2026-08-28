<?php

namespace App\Observers;

use App\Models\Stall;
use App\Services\Cache\ReferenceDataCacheService;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Log;

class StallObserver
{
    public function saved(Stall $stall): void
    {
        $this->invalidateCache($stall);
    }

    public function deleted(Stall $stall): void
    {
        $this->invalidateCache($stall);
    }

    protected function invalidateCache(Stall $stall): void
    {
        try {
            $service = App::make(ReferenceDataCacheService::class);
            $service->clearStallMapping();
            Log::info('Stall mapping cache cleared due to Stall mutation', ['stall_id' => $stall->stall_id]);
        } catch (\Exception $e) {
            Log::error('Failed to clear stall mapping cache in StallObserver', [
                'error' => $e->getMessage(),
                'stall_id' => $stall->stall_id,
            ]);
        }
    }
}
