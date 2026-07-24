<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\StallRental;
use App\Models\User;

class StallRentalPolicy
{
    /**
     * Determine if the user can view any stall rentals.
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
     * Determine if the user can view the stall rental.
     */
    public function view(User $user, StallRental $rental): bool
    {
        if ($user->role === UserRole::VENDOR && $rental->vendor?->user_id === $user->user_id) {
            return true;
        }

        if ($user->role === UserRole::SUPERVISOR && $rental->vendor?->supervisor_id === $user->user_id) {
            return true;
        }

        return in_array($user->role, [UserRole::HEAD, UserRole::REVENUE_CLERK_COLLECTOR], true);
    }

    /**
     * Determine if the market supervisor or head can terminate the rental.
     */
    public function terminate(User $user, StallRental $rental): bool
    {
        if (! $rental->canBeTerminated()) {
            return false;
        }

        if ($user->role === UserRole::SUPERVISOR && ($rental->vendor?->supervisor_id === null || (int) $rental->vendor?->supervisor_id === (int) $user->user_id)) {
            return true;
        }

        return $user->role === UserRole::HEAD;
    }

    /**
     * Determine if the vendor can request termination of their rental.
     */
    public function requestTermination(User $user, StallRental $rental): bool
    {
        if ($user->role !== UserRole::VENDOR) {
            return false;
        }

        if ($rental->vendor?->user_id !== $user->user_id) {
            return false;
        }

        if (! $rental->canBeTerminated()) {
            return false;
        }

        return ! $rental->hasPendingTerminationRequest();
    }

    /**
     * Determine if supervisor can handle (approve/reject) a vendor's termination request.
     */
    public function handleTerminationRequest(User $user, StallRental $rental): bool
    {
        if (! $rental->hasPendingTerminationRequest()) {
            return false;
        }

        if ($user->role === UserRole::SUPERVISOR && ($rental->vendor?->supervisor_id === null || (int) $rental->vendor?->supervisor_id === (int) $user->user_id)) {
            return true;
        }

        return $user->role === UserRole::HEAD;
    }
}
