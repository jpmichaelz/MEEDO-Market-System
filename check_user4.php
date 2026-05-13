<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

echo "=== User ID 4 Details ===" . PHP_EOL;
$user4 = \App\Models\User::find(4);

if ($user4) {
    echo "User ID: {$user4->user_id}" . PHP_EOL;
    echo "Username: {$user4->username}" . PHP_EOL;
    echo "Role: " . ($user4->role instanceof \App\Enums\UserRole ? $user4->role->value : $user4->role) . PHP_EOL;
} else {
    echo "User ID 4 not found" . PHP_EOL;
}

echo PHP_EOL . "=== User ID 2 Details (jopangs) ===" . PHP_EOL;
$user2 = \App\Models\User::find(2);

if ($user2) {
    echo "User ID: {$user2->user_id}" . PHP_EOL;
    echo "Username: {$user2->username}" . PHP_EOL;
    echo "Role: " . ($user2->role instanceof \App\Enums\UserRole ? $user2->role->value : $user2->role) . PHP_EOL;
} else {
    echo "User ID 2 not found" . PHP_EOL;
}
