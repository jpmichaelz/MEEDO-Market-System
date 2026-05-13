<?php

namespace App\Policies;

use App\Models\RentalApplication;
use App\Models\User;

class RentalApplicationPolicy
{
    /**
     * Determine if the user can view rental applications.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, ['market_supervisor', 'head']);
    }

    /**
     * Determine if the user can view the rental application.
     */
    public function view(User $user, RentalApplication $application): bool
    {
        // Vendors can view their own applications
        if ($user->role === 'vendor' && $application->vendor->user_id === $user->user_id) {
            return true;
        }

        // Market supervisors can view applications for vendors they manage
        if ($user->role === 'market_supervisor' && $application->vendor->supervisor_id === $user->user_id) {
            return true;
        }

        // Head can view all applications
        return $user->role === 'head';
    }

    /**
     * Determine if the user can create rental applications.
     */
    public function create(User $user): bool
    {
        return $user->role === 'vendor';
    }

    /**
     * Determine if the user can update the rental application.
     */
    public function update(User $user, RentalApplication $application): bool
    {
        // Market supervisors can update applications for vendors they manage
        if ($user->role === 'market_supervisor' && $application->vendor->supervisor_id === $user->user_id) {
            return true;
        }

        // Head can update all applications
        return $user->role === 'head';
    }

    /**
     * Determine if the user can delete the rental application.
     */
    public function delete(User $user, RentalApplication $application): bool
    {
        // Vendors can delete their own draft applications
        if ($user->role === 'vendor' && 
            $application->vendor->user_id === $user->user_id && 
            $application->application_status === 'draft') {
            return true;
        }

        // Head can delete any application
        return $user->role === 'head';
    }
}
