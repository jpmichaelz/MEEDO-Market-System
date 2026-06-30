<?php

namespace App\Console\Commands;

use App\Services\ActivityLogCleanupService;
use Illuminate\Console\Command;

class CleanActivityLogs extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'logs:clean';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Delete activity logs older than one month';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $deleted = app(ActivityLogCleanupService::class)->clean();

        $this->info("Deleted {$deleted} old activity logs.");

        return self::SUCCESS;
    }
}
