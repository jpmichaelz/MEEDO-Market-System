<?php

namespace App\Providers;

use App\Models\Establishment;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Observers\DashboardCacheObserver;
use App\Observers\ReferenceDataObserver;
use App\Observers\StallRentalObserver;
use App\Services\ActivityLogCleanupService;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->registerObservers();
        $this->scheduleActivityLogCleanup();

        \Illuminate\Notifications\DatabaseNotification::creating(function ($notification) {
            if (isset($notification->data['origin_role'])) {
                $notification->origin_role = $notification->data['origin_role'];
            }
        });
    }

    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(
            fn (): ?Password => app()->isProduction()
                ? Password::min(12)
                    ->mixedCase()
                    ->letters()
                    ->numbers()
                    ->symbols()
                    ->uncompromised()
                : null
        );
    }

    protected function registerObservers(): void
    {
        Vendor::observe(DashboardCacheObserver::class);
        Vendor::observe(\App\Observers\VendorObserver::class);
        Stall::observe(DashboardCacheObserver::class);
        RentalPayment::observe(DashboardCacheObserver::class);
        StallRental::observe(StallRentalObserver::class);

        \App\Models\LetterOfIntent::observe(\App\Observers\LetterOfIntentObserver::class);
        \App\Models\RentalApplication::observe(\App\Observers\RentalApplicationObserver::class);
        \App\Models\RentalBill::observe(\App\Observers\RentalBillObserver::class);

        Establishment::observe(ReferenceDataObserver::class);
        Section::observe(ReferenceDataObserver::class);
    }

    protected function scheduleActivityLogCleanup(): void
    {
        if ($this->app->runningInConsole() || $this->app->runningUnitTests()) {
            return;
        }

        $this->app->terminating(function (): void {
            app(ActivityLogCleanupService::class)->cleanIfDue();
        });
    }
}
