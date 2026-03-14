<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Staff;

echo "Updating Market Supervisor names...\n";

// Sample names for Market Supervisors
$supervisorNames = [
    11 => ['first_name' => 'Carlos', 'last_name' => 'Reyes', 'email' => 'carlos.reyes@meedo.gov'],
    24 => ['first_name' => 'Elena', 'last_name' => 'Morales', 'email' => 'elena.morales@meedo.gov'],
    37 => ['first_name' => 'Roberto', 'last_name' => 'Santos', 'email' => 'roberto.santos@meedo.gov'],
    42 => ['first_name' => 'Linda', 'last_name' => 'Garcia', 'email' => 'linda.garcia@meedo.gov'],
];

$supervisors = User::where('role', 'market_supervisor')->with('staff')->get();

foreach ($supervisors as $supervisor) {
    echo "Processing User ID: {$supervisor->user_id}\n";
    
    if (isset($supervisorNames[$supervisor->user_id])) {
        $nameData = $supervisorNames[$supervisor->user_id];
        
        // Update staff record only
        if ($supervisor->staff) {
            $supervisor->staff->first_name = $nameData['first_name'];
            $supervisor->staff->last_name = $nameData['last_name'];
            $supervisor->staff->contact_number = '09' . str_pad($supervisor->user_id, 9, '0', STR_PAD_LEFT);
            $supervisor->staff->email = $nameData['email'];
            $supervisor->staff->save();
            
            echo "  Updated name: {$nameData['first_name']} {$nameData['last_name']}\n";
            echo "  Updated email: {$nameData['email']}\n";
        } else {
            // Create staff record if it doesn't exist
            Staff::create([
                'user_id' => $supervisor->user_id,
                'first_name' => $nameData['first_name'],
                'last_name' => $nameData['last_name'],
                'contact_number' => '09' . str_pad($supervisor->user_id, 9, '0', STR_PAD_LEFT),
                'email' => $nameData['email'],
                'position' => 'Market Supervisor',
                'employment_status' => 'active',
            ]);
            
            echo "  Created staff record for {$nameData['first_name']} {$nameData['last_name']}\n";
        }
    } else {
        echo "  No predefined name for User ID {$supervisor->user_id}\n";
    }
    echo "---\n";
}

echo "Market Supervisor names updated successfully!\n";
