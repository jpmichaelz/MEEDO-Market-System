<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Schedule::command('backup:run')
    ->dailyAt('02:00') // Run every day at 2:00 AM
    ->runInBackground(); // Non-blocking

Schedule::command('billing:generate-monthly-bills')
    ->monthlyOn(1, '00:00') // Run on the 1st day of every month at midnight
    ->runInBackground();

Schedule::command('billing:update-overdue-bills')
    ->dailyAt('00:00') // Run every day at midnight to check for overdue bills
    ->runInBackground();

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
