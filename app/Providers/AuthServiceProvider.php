<?php

namespace App\Providers;

use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Policies\RentalApplicationPolicy;
use App\Policies\StallPolicy;
use App\Policies\StallRentalPolicy;
use App\Policies\VendorPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Stall::class => StallPolicy::class,
        Vendor::class => VendorPolicy::class,
        RentalApplication::class => RentalApplicationPolicy::class,
        StallRental::class => StallRentalPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        // Define role-based gates for additional security
        Gate::before(function ($user, $ability) {
            // Head users have all permissions
            if ($user->role === 'head') {
                return true;
            }
        });

        // Define specific gates for common operations
        Gate::define('manage-users', function ($user) {
            return $user->role === 'head';
        });

        Gate::define('manage-vendors', function ($user) {
            return in_array($user->role, ['market_supervisor', 'head']);
        });

        Gate::define('view-reports', function ($user) {
            return in_array($user->role, ['head', 'accountant_officer']);
        });

        Gate::define('handle-payments', function ($user) {
            return in_array($user->role, ['revenue_clerk_collector', 'head']);
        });
    }
}
