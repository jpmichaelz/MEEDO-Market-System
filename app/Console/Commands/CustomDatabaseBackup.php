<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

class CustomDatabaseBackup extends Command
{
    protected $signature = 'backup:custom-db';
    protected $description = 'Create SQL database backup (no ZIP)';

    public function handle()
    {
        try {
            $database = config('database.connections.mysql.database');
            
            // Create backup filename with timestamp
            $filename = 'backup_' . date('Y-m-d_H-i-s') . '.sql';
            $backupPath = storage_path("app/db-backups/{$filename}");
            
            // Ensure backup directory exists
            $storagePath = storage_path('app/db-backups');
            if (!is_dir($storagePath)) {
                mkdir($storagePath, 0755, true);
            }
            
            // Get all tables
            $tables = DB::select('SHOW TABLES');
            $tableField = 'Tables_in_' . $database;
            
            $sql = "-- Database Backup: {$database}\n";
            $sql .= "-- Generated on: " . date('Y-m-d H:i:s') . "\n\n";
            $sql .= "SET FOREIGN_KEY_CHECKS=0;\n\n";
            
            foreach ($tables as $table) {
                $tableName = $table->$tableField;
                
                // Get CREATE TABLE statement
                $createTable = DB::select("SHOW CREATE TABLE `{$tableName}`");
                $sql .= $createTable[0]->{'Create Table'} . ";\n\n";
                
                // Get table data
                $rows = DB::select("SELECT * FROM `{$tableName}`");
                
                if (!empty($rows)) {
                    $columns = array_keys((array)$rows[0]);
                    $columnsStr = '`' . implode('`, `', $columns) . '`';
                    
                    $sql .= "-- Dumping data for table `{$tableName}`\n";
                    foreach ($rows as $row) {
                        $values = [];
                        foreach ((array)$row as $value) {
                            $values[] = $value === null ? 'NULL' : "'" . addslashes($value) . "'";
                        }
                        $sql .= "INSERT INTO `{$tableName}` ({$columnsStr}) VALUES (" . implode(', ', $values) . ");\n";
                    }
                    $sql .= "\n";
                }
            }
            
            $sql .= "SET FOREIGN_KEY_CHECKS=1;\n";
            
            // Write SQL to file
            file_put_contents($backupPath, $sql);
            
            $this->info("Database backup created successfully: {$filename}");
            
            // Get file size for info
            $fileSize = filesize($backupPath);
            $this->info("Backup size: " . number_format($fileSize / 1024, 2) . " KB");
            
            return Command::SUCCESS;
            
        } catch (\Exception $e) {
            $this->error("Backup failed: " . $e->getMessage());
            return Command::FAILURE;
        }
    }
}
