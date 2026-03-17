# Database Backup System

## Overview

Custom SQL backup system that creates daily database backups and maintains only the 4 most recent files.

## Commands

### Create Backup

```bash
php artisan backup:custom-db
```

- Creates SQL backup file
- Saves to `storage/app/db-backups/backup_YYYY-MM-DD_HH-MM-SS.sql`
- Shows file size when complete

### Clean Old Backups

```bash
php artisan backup:custom-clean
```

- Deletes old backups
- Keeps only 4 most recent SQL files
- Shows which files were deleted

## Automatic Scheduling

### Option 1: Windows Task Scheduler (Recommended)

Create two separate tasks:

**Task 1 - Daily Backup:**

- Name: `Laravel Daily Backup`
- Time: 2:00 AM daily
- Program: `php`
- Arguments: `artisan backup:custom-db`
- Start in: `c:\laragon\www\MEEDO-Market-System-1`

**Task 2 - Daily Cleanup:**

- Name: `Laravel Backup Cleanup`
- Time: 3:00 AM daily
- Program: `php`
- Arguments: `artisan backup:custom-clean`
- Start in: `c:\laragon\www\MEEDO-Market-System-1`

### Option 2: Laravel Scheduler

Uses `bootstrap/app.php` with `withSchedule()` method:

- 2:00 AM: `backup:custom-db`
- 3:00 AM: `backup:custom-clean`
- Requires cron job or Task Scheduler to trigger `php artisan schedule:run`

## File Locations

### Backup Storage

- **Path**: `storage/app/db-backups/`
- **Format**: `backup_YYYY-MM-DD_HH-MM-SS.sql`
- **Retention**: 4 most recent files
- **Size**: ~48KB (varies with data)

### Configuration Files

- **Backup Command**: `app/Console/Commands/CustomDatabaseBackup.php`
- **Cleanup Command**: `app/Console/Commands/CustomBackupCleanup.php`
- **Filesystem Disk**: `config/filesystems.php` (db-backups disk)
- **Schedule**: `bootstrap/app.php`

## Features

### ✅ Advantages

- Human-readable SQL files
- Direct restoration with `mysql database < backup.sql`
- No ZIP extraction needed
- Universal MySQL compatibility
- Version control friendly

### ⚠️ Considerations

- Uncompressed files (larger than ZIP)
- Plain text (no encryption)
- Full database dumps only
- Manual setup required for automation

## Testing

### Manual Test Sequence

```bash
# Create backup
php artisan backup:custom-db

# Create multiple backups
php artisan backup:custom-db
php artisan backup:custom-db
php artisan backup:custom-db

# Test cleanup (keeps 4 latest)
php artisan backup:custom-clean

# Check results
dir storage\app\db-backups
```

### Restoration

```bash
# Restore from backup
mysql your_database_name < storage/app/db-backups/backup_YYYY-MM-DD_HH-MM-SS.sql
```

## Troubleshooting

### Common Issues

- **Permission denied**: Ensure `storage/app/db-backups/` is writable
- **Command not found**: Run from project root directory
- **Database connection**: Check `.env` database settings

### Logs

Check Laravel logs for errors:

```bash
php artisan log:clear
# Run backup command
php artisan backup:custom-db
# Check logs
tail -f storage/logs/laravel.log
```

## Maintenance

### Monthly Tasks

- Verify backup files are being created
- Check disk space usage
- Test restoration process
- Review backup retention policy

### File Cleanup

System automatically maintains 4 most recent backups. No manual cleanup needed unless changing retention policy.

---

_Last updated: March 17, 2026_
