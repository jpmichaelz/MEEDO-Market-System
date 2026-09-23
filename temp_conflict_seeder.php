<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$action = $argv[1] ?? 'create';

if ($action === 'create') {
    // Check if temp records already exist
    $existing = \App\Models\RentalApplication::where('notes', 'TEMP_TEST_CONFLICT')->get();
    if ($existing->isNotEmpty()) {
        echo "Found existing temp conflict applications: " . $existing->pluck('application_id')->implode(', ') . "\n";
        exit(0);
    }

    $app1 = \App\Models\RentalApplication::create([
        'vendor_id' => 1,
        'stall_id' => 40,
        'application_status' => 'pending',
        'submitted_at' => now(),
        'notes' => 'TEMP_TEST_CONFLICT',
    ]);

    $app2 = \App\Models\RentalApplication::create([
        'vendor_id' => 2,
        'stall_id' => 40,
        'application_status' => 'pending',
        'submitted_at' => now(),
        'notes' => 'TEMP_TEST_CONFLICT',
    ]);

    echo "Created temp conflict applications: #APP-" . $app1->application_id . " and #APP-" . $app2->application_id . " for Stall ID 40 (MARKET-1)\n";
} elseif ($action === 'delete') {
    $count = \App\Models\RentalApplication::where('notes', 'TEMP_TEST_CONFLICT')->delete();
    echo "Deleted {$count} temporary test conflict application(s).\n";
}
