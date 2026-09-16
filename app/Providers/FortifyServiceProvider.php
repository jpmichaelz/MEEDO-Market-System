<?php

namespace App\Providers;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Fortify\ResetUserPassword;
use App\Http\Responses\LoginResponse;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;
use Laravel\Fortify\Features;
use Laravel\Fortify\Fortify;

class FortifyServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(LoginResponseContract::class, LoginResponse::class);
        $this->app->singleton(TwoFactorLoginResponseContract::class, LoginResponse::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureActions();
        $this->configureViews();
        $this->configureRateLimiting();
    }

    /**
     * Configure Fortify actions.
     */
    private function configureActions(): void
    {
        Fortify::resetUserPasswordsUsing(ResetUserPassword::class);
        Fortify::createUsersUsing(CreateNewUser::class);
    }

    /**
     * Configure Fortify views.
     */
    private function configureViews(): void
    {
        Fortify::loginView(fn (Request $request) => Inertia::render('auth/login', [
            'canResetPassword' => Features::enabled(Features::resetPasswords()),
            'canRegister' => Features::enabled(Features::registration()),
            'status' => $request->session()->get('status'),
        ]));

        Fortify::resetPasswordView(fn (Request $request) => Inertia::render('auth/reset-password', [
            'email' => $request->email,
            'token' => $request->route('token'),
        ]));

        Fortify::requestPasswordResetLinkView(fn (Request $request) => Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::verifyEmailView(fn (Request $request) => Inertia::render('auth/verify-email', [
            'status' => $request->session()->get('status'),
        ]));

        Fortify::registerView(fn () => Inertia::render('auth/register'));

        Fortify::twoFactorChallengeView(fn () => Inertia::render('auth/two-factor-challenge'));

        Fortify::confirmPasswordView(fn () => Inertia::render('auth/confirm-password'));
    }

    /**
     * Configure rate limiting.
     */
    private function configureRateLimiting(): void
    {
        RateLimiter::for('two-factor', function (Request $request) {
            return Limit::perMinute(5)->by($request->session()->get('login.id'));
        });

        RateLimiter::for('login', function (Request $request) {
            $username = Str::transliterate(Str::lower((string) $request->input(Fortify::username())));
            $ip = $request->ip();

            $throttleKey = $username.'|'.$ip;

            return [
                Limit::perMinute(5)->by($throttleKey),
                Limit::perMinutes(5, 10)->by('login_user:'.$username),
                Limit::perMinute(30)->by('login_ip:'.$ip),
            ];
        });

        RateLimiter::for('registration', function (Request $request) {
            return Limit::perMinutes(5, 3)->by('registration:'.$request->ip())->response(function (Request $request, array $headers) {
                $retryAfter = (int) ($headers['Retry-After'] ?? 300);

                if ($request->header('X-Inertia')) {
                    return back()->withErrors([
                        'username' => 'Too many registration attempts. Please wait '.$retryAfter.' seconds before trying again.',
                    ])->with('seconds_remaining', $retryAfter);
                }

                return response()->json([
                    'message' => 'Too many registration attempts. Please try again in '.ceil($retryAfter / 60).' minutes.',
                    'errors' => [
                        'username' => ['Too many registration attempts from this IP. Please wait before trying again.'],
                    ],
                    'seconds_remaining' => $retryAfter,
                    'is_locked' => true,
                ], 429, $headers);
            });
        });

        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        // Prevent email-bombing via forgot-password endpoint
        // 3 requests per 15 minutes per IP address
        RateLimiter::for('forgot-password', function (Request $request) {
            return Limit::perMinutes(15, 3)->by('forgot-password:'.$request->ip())->response(function () {
                return response('Too many password reset requests. Please wait 15 minutes before trying again.', 429);
            });
        });

        // Prevent reset token generation spam via reset-password endpoint
        // 5 requests per 15 minutes per IP address
        RateLimiter::for('reset-password', function (Request $request) {
            return Limit::perMinutes(15, 5)->by('reset-password:'.$request->ip())->response(function () {
                return response('Too many password reset attempts. Please wait 15 minutes before trying again.', 429);
            });
        });
    }
}
