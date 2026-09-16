<?php

namespace App\Http\Middleware;

use App\Jobs\RunAutoBackup;
use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TriggersAutoBackup
{
    public function handle($request, Closure $next)
    {
        $response = $next($request);

        if (! config('backup.auto_backup_enabled', true)) {
            return $response;
        }

        $intervalHours = (int) config('backup.auto_backup_interval_hours', 24);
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
        $lock->release();

        // Dispatch the backup job asynchronously instead of running during page request
        try {
            RunAutoBackup::dispatch();
            Log::info('Auto backup job dispatched');
        } catch (\Exception $e) {
            Log::error('Failed to dispatch auto backup job', ['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
        }

        return $response;
    }
}
