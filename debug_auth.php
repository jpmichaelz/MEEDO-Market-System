<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== Authentication Debug ===" . PHP_EOL;

// Check if user is authenticated
$user = auth()->user();

if ($user) {
    echo "✓ User is authenticated" . PHP_EOL;
    echo "User ID: " . $user->id . PHP_EOL;
    echo "User Name: " . $user->name . PHP_EOL;
    echo "User Role: " . $user->role . PHP_EOL;
    echo "Email: " . $user->email . PHP_EOL;
    
    // Check if role is market_supervisor
    if ($user->role === 'market_supervisor') {
        echo "✓ User has market_supervisor role" . PHP_EOL;
    } else {
        echo "✗ User role is '" . $user->role . "', not 'market_supervisor'" . PHP_EOL;
    }
} else {
    echo "✗ No authenticated user found" . PHP_EOL;
    echo "You need to log in first" . PHP_EOL;
}

echo PHP_EOL . "=== Stall Check ===" . PHP_EOL;
$stall = \App\Models\Stall::find(7);
if ($stall) {
    echo "Stall 7 Status: " . $stall->status . PHP_EOL;
    if ($stall->status === 'available') {
        echo "✓ Stall is available (can be updated)" . PHP_EOL;
    } else {
        echo "✗ Stall is '" . $stall->status . "' (cannot be updated)" . PHP_EOL;
    }
} else {
    echo "✗ Stall 7 not found" . PHP_EOL;
}
