<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->validateCsrfTokens(except: [
            'api/stalls/occupied',
            'api/stalls/by-svg-cell/*',
            'api/stalls/*/availability',
            'api/stalls',
            'api/stalls/*',
            'api/stalls/bulk-update',
            'api/vendor/establishments',
        ]);

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->api(append: [
            // Use web middleware stack for proper session and CSRF handling
            'web',
        ]);

        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })
    ->withSchedule(function (Schedule $schedule): void {
        // Run custom SQL backup daily at 2 AM
        $schedule->command('backup:custom-db')
            ->dailyAt('02:00')
            ->description('Daily SQL database backup');

        // Run custom cleanup daily at 3 AM to keep only 4 latest backups
        $schedule->command('backup:custom-clean')
            ->dailyAt('03:00')
            ->description('Clean old backups - keep only 4 latest');

        // Clean orphaned stalls every hour
        $schedule->command('stalls:cleanup-orphaned')
            ->hourly()
            ->description('Clean up orphaned stalls and fix inconsistent statuses');
    })->create();
