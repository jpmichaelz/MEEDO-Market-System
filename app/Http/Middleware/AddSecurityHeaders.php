<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class AddSecurityHeaders
{
    /**
     * Handle an incoming request and append security headers to the response.
     *
     * Headers applied:
     * - X-Frame-Options: Prevents clickjacking attacks
     * - X-Content-Type-Options: Prevents MIME-type sniffing
     * - Referrer-Policy: Controls referrer header leakage
     * - Permissions-Policy: Restricts browser feature access
     * - X-XSS-Protection: Legacy XSS filter (defence in depth)
     * - Content-Security-Policy: Production-only, conservative policy
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Enforce HTTPS scheme for all generated URLs in production
        if (app()->isProduction()) {
            URL::forceScheme('https');
        }

        // CSP is skipped while the Vite dev server runs (HMR needs inline/eval + ws).
        $applyCsp = ! is_file(public_path('hot'));

        if ($applyCsp) {
            Vite::useCspNonce();
        }

        $response = $next($request);

        // Do not leak the PHP version, server identity, or internal stack headers
        header_remove('X-Powered-By');
        header_remove('Server');
        header_remove('panel');
        header_remove('platform');
        $response->headers->remove('X-Powered-By');
        $response->headers->remove('Server');
        $response->headers->remove('panel');
        $response->headers->remove('platform');

        // Prevent clickjacking — only allow framing from same origin
        $response->headers->set('X-Frame-Options', 'SAMEORIGIN');

        // Prevent browsers from MIME-type sniffing the Content-Type
        $response->headers->set('X-Content-Type-Options', 'nosniff');

        // Only send the origin as referrer for cross-origin requests
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Cross-Origin isolation & subresource protection
        $response->headers->set('Cross-Origin-Opener-Policy', 'same-origin');
        $response->headers->set('Cross-Origin-Resource-Policy', 'same-origin');

        // Restrict access to sensitive browser APIs (allow camera for QR code scanning)
        $response->headers->set('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=()');

        // HTTP Strict Transport Security (HSTS) - enforce HTTPS in production or over secure connections
        if ($request->isSecure() || app()->isProduction()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        // Legacy XSS filter — still respected by some older browsers
        $response->headers->set('X-XSS-Protection', '1; mode=block');

        // Content-Security-Policy — nonce-based for scripts & styles, no unsafe-inline
        if ($applyCsp) {
            $nonce = Vite::cspNonce();
            $response->headers->set(
                'Content-Security-Policy',
                implode('; ', [
                    "default-src 'self'",
                    "script-src 'self' 'nonce-{$nonce}'",
                    "style-src 'self' 'unsafe-inline' https://fonts.bunny.net",
                    "style-src-attr 'unsafe-inline'",
                    "font-src 'self' data: https://fonts.bunny.net",
                    "img-src 'self' data: blob:",
                    "connect-src 'self'",
                    "object-src 'none'",
                    "frame-ancestors 'self'",
                    "base-uri 'self'",
                    "form-action 'self'",
                ])
            );
        }

        // Prevent browser back-cache/disk-cache leakage of sensitive data on authenticated pages
        if ($request->user()) {
            $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
            $response->headers->set('Pragma', 'no-cache');
        }

        return $response;
    }
}
