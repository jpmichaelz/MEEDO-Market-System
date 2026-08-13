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

Schedule::command('billing:check-due-reminders')
    ->dailyAt('07:00') // Run every day at 7:00 AM to check 10-day and 5-day due date reminders
    ->runInBackground();

Schedule::command('stalls:expire-pending-deposits')
    ->dailyAt('00:00') // Run every day at midnight to expire unpaid 5-day security deposit approvals
    ->runInBackground();

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
