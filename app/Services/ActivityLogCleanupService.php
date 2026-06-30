<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Support\Facades\Cache;

class ActivityLogCleanupService
{
    private const CACHE_KEY = 'activity_logs_last_cleaned_at';

    private const LOCK_KEY = 'activity_logs_cleanup';

    public function cleanIfDue(): int
    {
        if ($this->wasCleanedRecently()) {
            return 0;
        }

        $lock = Cache::lock(self::LOCK_KEY, 60);

        if (! $lock->get()) {
            return 0;
        }

        try {
            if ($this->wasCleanedRecently()) {
                return 0;
            }

            return $this->deleteOldLogs();
        } finally {
            $lock->release();
        }
    }

    public function clean(): int
    {
        $lock = Cache::lock(self::LOCK_KEY, 60);

        if (! $lock->get()) {
            return 0;
        }

        try {
            return $this->deleteOldLogs();
        } finally {
            $lock->release();
        }
    }

    private function deleteOldLogs(): int
    {
        $deleted = ActivityLog::where('created_at', '<', now()->subMonth())->delete();

        Cache::forever(self::CACHE_KEY, now());

        return $deleted;
    }

    private function wasCleanedRecently(): bool
    {
        $lastCleaned = Cache::get(self::CACHE_KEY);

        return $lastCleaned !== null && $lastCleaned->greaterThan(now()->subMonth());
    }
}
