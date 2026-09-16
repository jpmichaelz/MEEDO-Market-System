<?php

namespace App\Observers;

use App\Models\Establishment;
use App\Models\Section;
use App\Services\Cache\ReferenceDataCacheService;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Log;

class ReferenceDataObserver
{
    public function saved($model): void
    {
        $this->invalidateCache($model);
    }

    public function deleted($model): void
    {
        $this->invalidateCache($model);
    }

    protected function invalidateCache($model): void
    {
        try {
            $service = App::make(ReferenceDataCacheService::class);

            if ($model instanceof Establishment) {
                $service->clear('establishments');
                Log::info('Establishment cache cleared', ['id' => $model->getKey()]);
            } elseif ($model instanceof Section) {
                $service->clear('sections');
                Log::info('Section cache cleared', ['id' => $model->getKey()]);
            }
        } catch (\Exception $e) {
            Log::error('Failed to clear reference data cache', [
                'error' => $e->getMessage(),
                'model' => get_class($model),
            ]);
        }
    }
}
