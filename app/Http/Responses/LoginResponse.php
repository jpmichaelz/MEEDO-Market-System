<?php

namespace App\Http\Responses;

use App\Services\ActivityLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request): RedirectResponse
    {
        $user = auth()->user();
        Log::info('CUSTOM LOGIN RESPONSE FIRED | User: '.$user?->id.' | Raw Role: '.json_encode($user?->role).' | Role Value: '.($user?->role?->value ?? 'NULL'));

        // Log the login activity
        if ($user) {
            ActivityLogger::login($user);
        }

        $role = $user?->role?->value ?? 'default';

        $vendorRoute = 'vendor.dashboard';
        if ($role === 'vendor') {
            $vendor = $user?->vendor;
            if (! $vendor || $vendor->approval_status !== 'approved') {
                $vendorRoute = 'vendor.pending-approval';
            }
        }

        $redirectTo = match ($role) {
            'head' => route('head.dashboard'),
            'vendor' => route($vendorRoute),
            'market_supervisor' => route('market-supervisor.dashboard'),
            'revenue_clerk_collector' => route('rcc.dashboard'),
            default => route('dashboard'),
        };

        Log::info('REDIRECTING TO: '.$redirectTo);

        return redirect($redirectTo);
    }
}

