<?php

namespace App\Console\Commands;

use App\Models\ActivityLog;
use Illuminate\Console\Command;

class ClearOldActivityLogs extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'activity-logs:clear {months=6 : Number of months to keep logs for} {--force : Force deletion without confirmation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clear old activity logs from the database';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $months = (int) $this->argument('months');
        $force = $this->option('force');
        
        if ($months < 1) {
            $this->error('Months must be at least 1');
            return 1;
        }

        $cutoffDate = now()->subMonths($months);
        
        $this->info("Clearing activity logs older than {$months} months (before {$cutoffDate->format('Y-m-d H:i:s')})");
        
        // Count logs to be deleted
        $logsToDelete = ActivityLog::where('created_at', '<', $cutoffDate)->count();
        
        if ($logsToDelete === 0) {
            $this->info('No old activity logs found to delete.');
            return 0;
        }
        
        $this->info("Found {$logsToDelete} logs to delete.");
        
        // Confirm deletion unless --force is used
        if (!$force) {
            if (!$this->confirm('Do you want to proceed with deleting these logs?')) {
                $this->info('Operation cancelled.');
                return 0;
            }
        }
        
        // Delete the logs
        $deletedCount = ActivityLog::where('created_at', '<', $cutoffDate)->delete();
        
        $this->info("Successfully deleted {$deletedCount} activity logs.");
        
        return 0;
    }
}
