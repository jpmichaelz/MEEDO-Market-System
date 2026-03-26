<?php

namespace App\Providers;

use App\Observers\ActivityLogObserver;
use App\Models\User;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use Illuminate\Foundation\Application;
use Illuminate\Support\ServiceProvider;

class ActivityLogServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        // Register model observers for automatic logging
        $this->registerModelObservers();
    }

    /**
     * Register model observers for automatic activity logging.
     */
    private function registerModelObservers(): void
    {
        // Core models that should be tracked
        $trackedModels = [
            User::class,
            Stall::class,
            StallRental::class,
            Vendor::class,
        ];

        foreach ($trackedModels as $model) {
            if (class_exists($model)) {
                $model::observe(ActivityLogObserver::class);
            }
        }
    }
}
