<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;
use Illuminate\Support\Facades\Log;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $except = [
        // Only exclude GET endpoints (read-only operations)
        'api/stalls/occupied',
        'api/stalls/by-svg-cell/*',
        'api/stalls/*/availability',
        'api/vendor/establishments',

        // IMPORTANT: All POST/PUT/DELETE endpoints require CSRF protection
        // 'api/stalls' - CREATE requires CSRF
        // 'api/stalls/*' - UPDATE/DELETE require CSRF
    ];

    public function handle($request, \Closure $next)
    {
        Log::info('CSRF CHECK START', [
            'url' => $request->fullUrl(),
            'method' => $request->method(),
            'has_session' => $request->hasSession(),
            'session_token' => $request->session()->token(),
            'header_token' => $request->header('X-CSRF-TOKEN'),
            'input_token' => $request->input('_token'),
        ]);

        $response = parent::handle($request, $next);

        Log::info('CSRF CHECK END', ['status' => $response->status()]);

        return $response;
    }
}
