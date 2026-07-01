<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TriggersAutoBackup
{
    public function handle($request, Closure $next)
    {
        $response = $next($request);

        if (! env('AUTO_BACKUP_ENABLED', true)) {
            return $response;
        }

        $intervalHours = (int) env('AUTO_BACKUP_INTERVAL_HOURS', 24);
        $cacheKey = 'auto_backup_last_run';
        $lockKey = 'auto_backup_lock';

        $lastRun = Cache::get($cacheKey);
        if ($lastRun && now()->diffInHours($lastRun) < $intervalHours) {
            return $response;
        }

        $lock = Cache::lock($lockKey, 300);
        if (! $lock->get()) {
            return $response;
        }

        Cache::put($cacheKey, now());

        try {
            Artisan::call('backup:run');
            Artisan::call('backup:clean');
        } catch (\Exception $e) {
            Log::error('Auto backup failed', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
        } finally {
            $lock->release();
        }

        return $response;
    }
}
