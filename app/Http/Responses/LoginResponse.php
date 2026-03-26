<?php

namespace App\Http\Responses;

use App\Enums\UserRole;
use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): RedirectResponse
    {
        $user = auth()->user();
        \Illuminate\Support\Facades\Log::info('CUSTOM LOGIN RESPONSE FIRED | User: ' . $user?->id . ' | Raw Role: ' . json_encode($user?->role) . ' | Role Value: ' . ($user?->role?->value ?? 'NULL'));

        // Log the login activity
        if ($user) {
            ActivityLogger::login($user);
        }

        $role = $user?->role?->value ?? 'default';

        \Illuminate\Support\Facades\Log::info('MATCHING ROLE: ' . $role);

        $redirectTo = match ($role) {
            'head'                      => route('head.dashboard'),
            'vendor'                    => route('vendor.dashboard'),
            'market_supervisor'         => route('market-supervisor.dashboard'),
            'revenue_clerk_collector'   => route('rcc.dashboard'),
            default                     => route('dashboard'),
        };

        \Illuminate\Support\Facades\Log::info('REDIRECTING TO: ' . $redirectTo);

        return redirect($redirectTo);
    }
}