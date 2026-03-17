<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use SplFileInfo;

class CustomBackupCleanup extends Command
{
    protected $signature = 'backup:custom-clean';
    protected $description = 'Custom cleanup to keep only 4 most recent backups';

    public function handle()
    {
        $disk = Storage::disk('db-backups');
        $files = $disk->allFiles();
        
        // Filter for SQL files only
        $sqlFiles = [];
        foreach ($files as $file) {
            if (str_ends_with($file, '.sql')) {
                $sqlFiles[$file] = $disk->lastModified($file);
            }
        }
        
        // Sort files by modification time (newest first)
        arsort($sqlFiles);
        
        // Keep only 4 most recent files
        $filesToDelete = array_slice(array_keys($sqlFiles), 4);
        
        foreach ($filesToDelete as $file) {
            $disk->delete($file);
            $this->info("Deleted old backup: {$file}");
        }
        
        $remaining = count($sqlFiles) - count($filesToDelete);
        $this->info("Cleanup completed. Kept {$remaining} most recent backups.");
        
        return Command::SUCCESS;
    }
}
