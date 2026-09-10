<?php

use App\Http\Middleware\AddSecurityHeaders;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

it('attaches standard security headers to responses', function () {
    $middleware = new AddSecurityHeaders;
    $request = Request::create('/', 'GET');

    $response = $middleware->handle($request, function () {
        return new Response('OK');
    });

    expect($response->headers->get('X-Frame-Options'))->toBe('SAMEORIGIN')
        ->and($response->headers->get('X-Content-Type-Options'))->toBe('nosniff')
        ->and($response->headers->get('Referrer-Policy'))->toBe('strict-origin-when-cross-origin')
        ->and($response->headers->get('Cross-Origin-Opener-Policy'))->toBe('same-origin')
        ->and($response->headers->get('Cross-Origin-Resource-Policy'))->toBe('same-origin')
        ->and($response->headers->get('Permissions-Policy'))->toContain('camera=(self)');
});

it('attaches HSTS when request is secure', function () {
    $middleware = new AddSecurityHeaders;
    $request = Request::create('https://localhost/', 'GET');

    $response = $middleware->handle($request, function () {
        return new Response('OK');
    });

    expect($response->headers->get('Strict-Transport-Security'))->toBe('max-age=31536000; includeSubDomains');
});

it('does not attach HSTS on insecure local requests', function () {
    $middleware = new AddSecurityHeaders;
    $request = Request::create('http://localhost/', 'GET');

    $response = $middleware->handle($request, function () {
        return new Response('OK');
    });

    expect($response->headers->has('Strict-Transport-Security'))->toBeFalse();
});
