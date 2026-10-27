<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Stall;
use App\Models\User;

class StallPolicy
{
    /**
     * Determine if the user can view any stalls.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [
            UserRole::SUPERVISOR,
            UserRole::HEAD,
            UserRole::REVENUE_CLERK_COLLECTOR,
        ], true);
    }

    /**
     * Determine if the user can view the stall.
     */
    public function view(User $user, Stall $stall): bool
    {
        return in_array($user->role, [
            UserRole::SUPERVISOR,
            UserRole::HEAD,
            UserRole::REVENUE_CLERK_COLLECTOR,
        ], true);
    }

    /**
     * Determine if the user can create stalls.
     */
    public function create(User $user): bool
    {
        return $user->role === UserRole::SUPERVISOR;
    }

    /**
     * Determine if the user can update the stall.
     */
    public function update(User $user, Stall $stall): bool
    {
        return $user->role === UserRole::SUPERVISOR && in_array($stall->status, ['available', 'maintenance'], true);
    }

    /**
     * Determine if the user can bulk update stalls.
     */
    public function bulkUpdate(User $user): bool
    {
        return $user->role === UserRole::SUPERVISOR;
    }

    /**
     * Determine if the user can delete the stall.
     */
    public function delete(User $user, Stall $stall): bool
    {
        return $user->role === UserRole::SUPERVISOR && $stall->status === 'available';
    }

    /**
     * Determine if the user can check stall availability.
     */
    public function checkAvailability(User $user): bool
    {
        return in_array($user->role, [UserRole::VENDOR, UserRole::SUPERVISOR], true);
    }
}
