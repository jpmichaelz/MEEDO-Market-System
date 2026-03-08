<?php

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
    
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

echo "=== REMOVING APPROVAL_STATUS FROM LETTER_OF_INTENT TABLE ===\n\n";

try {
    // Check if column exists
    if (Schema::hasColumn('letter_of_intent', 'approval_status')) {
        echo "Found approval_status column in letter_of_intent table.\n";
        echo "Removing column...\n";
        
        // Drop the column
        Schema::table('letter_of_intent', function ($table) {
            $table->dropColumn('approval_status');
        });
        
        echo "✅ approval_status column removed successfully!\n";
    } else {
        echo "❌ approval_status column does not exist in letter_of_intent table.\n";
    }
    
    // Verify the column is gone
    if (!Schema::hasColumn('letter_of_intent', 'approval_status')) {
        echo "✅ Verification passed: Column successfully removed.\n";
    } else {
        echo "❌ Verification failed: Column still exists.\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}

echo "\n=== OPERATION COMPLETE ===\n";
