<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Vendor;

class VendorPolicy
{
    /**
     * Determine if the user can view any vendors.
     */
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [UserRole::SUPERVISOR, UserRole::HEAD], true);
    }

    /**
     * Determine if the user can view the vendor.
     */
    public function view(User $user, Vendor $vendor): bool
    {
        // Users can view their own vendor profile
        if ($user->role === UserRole::VENDOR && $vendor->user_id === $user->user_id) {
            return true;
        }

        // Market supervisors can view vendors they manage
        if ($user->role === UserRole::SUPERVISOR && $vendor->supervisor_id === $user->user_id) {
            return true;
        }

        // Head can view all vendors
        return $user->role === UserRole::HEAD;
    }

    /**
     * Determine if the user can update the vendor.
     */
    public function update(User $user, Vendor $vendor): bool
    {
        // Market supervisors can update vendors they manage
        if ($user->role === UserRole::SUPERVISOR && $vendor->supervisor_id === $user->user_id) {
            return true;
        }

        // Head can update all vendors
        return $user->role === UserRole::HEAD;
    }

    /**
     * Determine if the user can review vendors.
     */
    public function review(User $user, Vendor $vendor): bool
    {
        return $user->role === UserRole::SUPERVISOR
            && ($vendor->supervisor_id === null || (int) $vendor->supervisor_id === (int) $user->user_id);
    }

    /**
     * Determine if the user can approve vendors.
     */
    public function approve(User $user, Vendor $vendor): bool
    {
        return $user->role === UserRole::SUPERVISOR
            && ($vendor->supervisor_id === null || (int) $vendor->supervisor_id === (int) $user->user_id);
    }

    /**
     * Determine if the user can reject vendors.
     */
    public function reject(User $user, Vendor $vendor): bool
    {
        return $user->role === UserRole::SUPERVISOR && $vendor->supervisor_id === $user->user_id;
    }

    /**
     * Determine if the user can delete (archive) the vendor.
     */
    public function delete(User $user, Vendor $vendor): bool
    {
        return in_array($user->role, [UserRole::SUPERVISOR, UserRole::HEAD], true);
    }

    /**
     * Determine if the user can restore an archived vendor.
     */
    public function restore(User $user, Vendor $vendor): bool
    {
        return in_array($user->role, [UserRole::SUPERVISOR, UserRole::HEAD], true);
    }

    /**
     * Determine if the user can permanently delete the vendor.
     */
    public function forceDelete(User $user, Vendor $vendor): bool
    {
        return in_array($user->role, [UserRole::SUPERVISOR, UserRole::HEAD], true);
    }
}
