<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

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
}
