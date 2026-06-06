<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

echo "Testing Vendor Factory...\n";

try {
    echo "Creating user...\n";
    $user = App\Models\User::factory()->vendor()->create();
    echo 'User created with ID: '.$user->user_id."\n";
    echo 'User data: '.json_encode($user->toArray())."\n\n";

    echo "Creating vendor...\n";
    $vendor = App\Models\Vendor::factory()->approved()->create(['user_id' => $user->user_id]);
    echo 'Vendor created with ID: '.$vendor->vendor_id."\n";
    echo 'Vendor data: '.json_encode($vendor->toArray())."\n\n";

    echo "SUCCESS!\n";
} catch (Exception $e) {
    echo 'ERROR: '.$e->getMessage()."\n";
    echo "Stack trace:\n".$e->getTraceAsString()."\n";
}
