<?php

use App\Http\Middleware\AddSecurityHeaders;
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
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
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
            // Invalidates sessions when a user's password hash changes
            // (e.g. after password reset or forced password change).
            // Prevents session hijacking after credential changes.
            AuthenticateSession::class,
            // Adds security response headers to every web response.
            AddSecurityHeaders::class,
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
        $exceptions->render(function (ValidationException $e, Request $request) {
            if ($request->is('login') && ($request->expectsJson() || $request->isXmlHttpRequest() || $request->ajax())) {
                $username = Str::transliterate(Str::lower((string) $request->input('username')));
                $ip = $request->ip();
                $throttleKey = $username.'|'.$ip;

                $userKey = 'login_user:'.$username;
                $ipKey = 'login_ip:'.$ip;

                $isLocked = RateLimiter::tooManyAttempts($throttleKey, 5)
                    || RateLimiter::tooManyAttempts($userKey, 10)
                    || RateLimiter::tooManyAttempts($ipKey, 30);

                $attemptsLeft = $isLocked ? 0 : max(0, RateLimiter::remaining($throttleKey, 5));
                $secondsRemaining = $isLocked
                    ? max(
                        RateLimiter::availableIn($throttleKey),
                        RateLimiter::availableIn($userKey),
                        RateLimiter::availableIn($ipKey)
                    )
                    : 0;

                return response()->json([
                    'message' => $e->getMessage(),
                    'errors' => $e->errors(),
                    'attempts_left' => $attemptsLeft,
                    'seconds_remaining' => $secondsRemaining,
                    'is_locked' => $isLocked,
                ], $isLocked ? 429 : 422);
            }
        });

        $exceptions->render(function (ThrottleRequestsException $e, Request $request) {
            $headers = $e->getHeaders();
            $retryAfter = (int) ($headers['Retry-After'] ?? 60);

            // If it's an Inertia request to register, redirect back with standard validation error
            if ($request->is('register') && $request->header('X-Inertia')) {
                return back()->withErrors([
                    'username' => 'Too many registration attempts. Please wait '.$retryAfter.' seconds before trying again.',
                ])->with('seconds_remaining', $retryAfter);
            }

            if ($request->is('login', 'register') || $request->expectsJson() || $request->isXmlHttpRequest() || $request->ajax()) {
                return response()->json([
                    'message' => 'Too many attempts. Please wait before trying again.',
                    'errors' => [
                        'username' => ['Too many attempts. Please wait '.$retryAfter.' seconds before trying again.'],
                    ],
                    'attempts_left' => 0,
                    'seconds_remaining' => $retryAfter,
                    'is_locked' => true,
                ], 429, $headers);
            }
        });

        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            if ($request->expectsJson() || $request->isXmlHttpRequest() || $request->ajax()) {
                return $response;
            }

            if (in_array($response->getStatusCode(), [403, 404, 405, 419, 429, 500, 503]) && ! app()->runningUnitTests()) {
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
