<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== CSRF Debug ===" . PHP_EOL;

// Generate a fresh CSRF token
$token = csrf_token();
echo "Fresh CSRF Token: " . $token . PHP_EOL;
echo "Token Length: " . strlen($token) . PHP_EOL;

// Check session
echo "Session ID: " . session()->getId() . PHP_EOL;
echo "Session is started: " . (session()->isStarted() ? 'Yes' : 'No') . PHP_EOL;

// Check if CSRF is enabled
echo "CSRF Middleware Enabled: " . (config('app.env') !== 'testing' ? 'Yes' : 'No') . PHP_EOL;

// Test CSRF verification
echo PHP_EOL . "=== CSRF Verification Test ===" . PHP_EOL;
try {
    $request = new \Illuminate\Http\Request();
    $request->merge(['_token' => $token]);
    
    $middleware = new \Illuminate\Foundation\Http\Middleware\VerifyCsrfToken($app);
    $middleware->handle($request, function($req) {
        echo "✓ CSRF verification passed" . PHP_EOL;
        return response('OK');
    });
} catch (Exception $e) {
    echo "✗ CSRF verification failed: " . $e->getMessage() . PHP_EOL;
}
