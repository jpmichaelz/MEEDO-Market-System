<?php

namespace App\Providers;

use App\Models\Establishment;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use App\Observers\DashboardCacheObserver;
use App\Observers\ReferenceDataObserver;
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
        User::observe(DashboardCacheObserver::class);
        Vendor::observe(DashboardCacheObserver::class);
        Stall::observe(DashboardCacheObserver::class);
        RentalPayment::observe(DashboardCacheObserver::class);

        Establishment::observe(ReferenceDataObserver::class);
        Section::observe(ReferenceDataObserver::class);
    }
}
