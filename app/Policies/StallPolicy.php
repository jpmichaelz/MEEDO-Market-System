<?php

namespace App\Policies;

use App\Models\Stall;
use App\Models\User;

class StallPolicy
{
    /**
     * Determine if the user can view any stalls.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['market_supervisor', 'head', 'accountant_officer', 'revenue_clerk_collector']);
    }

    /**
     * Determine if the user can view the stall.
     */
    public function view(User $user, Stall $stall): bool
    {
        return in_array($user->role, ['market_supervisor', 'head', 'accountant_officer', 'revenue_clerk_collector']);
    }

    /**
     * Determine if the user can create stalls.
     */
    public function create(User $user): bool
    {
        return $user->role === 'market_supervisor';
    }

    /**
     * Determine if the user can update the stall.
     */
    public function update(User $user, Stall $stall): bool
    {
        // Debug logging
        \Log::info('StallPolicy::update check', [
            'user_id' => $user->user_id,
            'user_role_type' => gettype($user->role),
            'user_role_value' => $user->role instanceof \App\Enums\UserRole ? $user->role->value : $user->role,
            'stall_id' => $stall->stall_id,
            'stall_status' => $stall->status,
            'role_comparison' => $user->role instanceof \App\Enums\UserRole ? $user->role->value === 'market_supervisor' : $user->role === 'market_supervisor',
            'status_comparison' => $stall->status === 'available',
        ]);

        // Only market supervisors can update stalls, and only if they're available
        $isMarketSupervisor = $user->role instanceof \App\Enums\UserRole
            ? $user->role->value === 'market_supervisor'
            : $user->role === 'market_supervisor';

        return $isMarketSupervisor && $stall->status === 'available';
    }

    /**
     * Determine if the user can bulk update stalls.
     */
    public function bulkUpdate(User $user): bool
    {
        $isMarketSupervisor = $user->role instanceof \App\Enums\UserRole
            ? $user->role->value === 'market_supervisor'
            : $user->role === 'market_supervisor';

        return $isMarketSupervisor;
    }

    /**
     * Determine if the user can delete the stall.
     */
    public function delete(User $user, Stall $stall): bool
    {
        return $user->role === 'market_supervisor' && $stall->status === 'available';
    }

    /**
     * Determine if the user can check stall availability.
     */
    public function checkAvailability(User $user): bool
    {
        return in_array($user->role, ['vendor', 'market_supervisor']);
    }
}
