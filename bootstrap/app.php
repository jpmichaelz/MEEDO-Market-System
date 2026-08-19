<?php

use App\Http\Middleware\ForcePasswordChangeMiddleware;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RoleMiddleware;
use App\Http\Middleware\TriggersAutoBackup;
use App\Http\Middleware\VendorApprovalMiddleware;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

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
            'api/vendor/establishments',
        ]);

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            TriggersAutoBackup::class,
            ForcePasswordChangeMiddleware::class,
        ]);

        $middleware->throttleApi('api');

        $middleware->api(append: [
            // Use web middleware stack for proper session and CSRF handling
            'web',
        ]);

        $middleware->alias([
            'role' => RoleMiddleware::class,
            'vendor.approved' => VendorApprovalMiddleware::class,
            'force.password.change' => ForcePasswordChangeMiddleware::class,
        ]);

    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            if (in_array($response->getStatusCode(), [403, 404, 419, 429, 500, 503]) && ! app()->runningUnitTests()) {
                return Inertia::render('Error', [
                    'status' => $response->getStatusCode(),
                ])
                    ->toResponse($request)
                    ->setStatusCode($response->getStatusCode());
            }

            return $response;
        });
    })
    ->withSchedule(function (Schedule $schedule): void {
        // Clean orphaned stalls every hour
        $schedule->command('stalls:cleanup-orphaned')
            ->hourly()
            ->description('Clean up orphaned stalls and fix inconsistent statuses');
    })->create();
