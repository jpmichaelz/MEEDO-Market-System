<?php

namespace App\Providers;

use App\Models\Establishment;
use App\Models\LetterOfIntent;
use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Observers\DashboardCacheObserver;
use App\Observers\LetterOfIntentObserver;
use App\Observers\ReferenceDataObserver;
use App\Observers\RentalApplicationObserver;
use App\Observers\RentalBillObserver;
use App\Observers\StallObserver;
use App\Observers\StallRentalObserver;
use App\Observers\VendorObserver;
use App\Services\ActivityLogCleanupService;
use App\Services\ActivityLogger;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Event;
use Carbon\CarbonImmutable;
use Illuminate\Notifications\DatabaseNotification;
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

        Event::listen(Failed::class, function (Failed $event) {
            $attempted = (string) ($event->credentials['username'] ?? $event->credentials['email'] ?? 'unknown');
            ActivityLogger::log(
                action: 'login_failed',
                description: 'Failed login attempt for "'.mb_substr($attempted, 0, 100).'" from IP '.request()->ip(),
                user: $event->user instanceof \App\Models\User ? $event->user : null,
            );
        });

        Event::listen(Logout::class, function (Logout $event) {
            if ($event->user instanceof \App\Models\User) {
                ActivityLogger::logout($event->user);
            }
        });

        DatabaseNotification::creating(function ($notification) {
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
                ? Password::min(8)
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
        Vendor::observe(VendorObserver::class);
        Stall::observe(DashboardCacheObserver::class);
        Stall::observe(StallObserver::class);
        RentalPayment::observe(DashboardCacheObserver::class);
        RentalBill::observe(DashboardCacheObserver::class);
        StallRental::observe(DashboardCacheObserver::class);
        StallRental::observe(StallRentalObserver::class);

        LetterOfIntent::observe(LetterOfIntentObserver::class);
        RentalApplication::observe(RentalApplicationObserver::class);
        RentalBill::observe(RentalBillObserver::class);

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
