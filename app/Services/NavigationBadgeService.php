<?php

namespace App\Services;

use App\Models\MaintenanceTicket;
use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Support\Facades\Cache;

class NavigationBadgeService
{
    /**
     * Cache TTL in seconds (5 minutes = 300 seconds).
     * Since observers and actions explicitly clear cache when data changes,
     * this safely prevents redundant DB queries during normal page navigations.
     */
    protected const CACHE_TTL = 300;

    /**
     * Get sidebar badge counts for a specific user based on their role.
     *
     * @return array<string, int|string>
     */
    public function getBadgeCounts(?User $user): array
    {
        if (! $user) {
            return [];
        }

        $role = $user->role instanceof \BackedEnum ? $user->role->value : (string) $user->role;
        $cacheKey = in_array($role, ['vendor'], true)
            ? "nav_badges_vendor_{$user->user_id}"
            : "nav_badges_role_{$role}";

        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($user, $role) {
            return match ($role) {
                'market_supervisor', 'supervisor' => $this->getMarketSupervisorBadges(),
                'head' => $this->getHeadBadges(),
                'revenue_clerk_collector', 'rcc' => $this->getRccBadges(),
                'vendor' => $this->getVendorBadges($user),
                default => [],
            };
        });
    }

    /**
     * Clear cached navigation badge counts for specific roles.
     *
     * @param  array<int, string>  $roles
     */
    public function clearCacheForRoles(array $roles, ?int $userId = null): void
    {
        foreach ($roles as $role) {
            Cache::forget("nav_badges_role_{$role}");
        }

        $targetUserId = $userId ?? auth()->id();
        if ($targetUserId) {
            Cache::forget("nav_badges_vendor_{$targetUserId}");
        }
    }

    /**
     * Clear cached navigation badge counts for a specific vendor user.
     */
    public function clearCacheForUser(User|int $user): void
    {
        $userId = $user instanceof User ? $user->user_id : $user;
        Cache::forget("nav_badges_vendor_{$userId}");
    }

    /**
     * Badge counts for Market Supervisor role.
     *
     * @return array<string, int>
     */
    protected function getMarketSupervisorBadges(): array
    {
        // 1. Pending rental applications needing review/approval
        $pendingRentalApplications = RentalApplication::query()
            ->awaitingReview()
            ->count();

        // 2 & 4. Combine StallRental checks into a single query to reduce DB roundtrips
        $stallRentalCounts = StallRental::query()
            ->whereHas('vendor')
            ->selectRaw('
                COUNT(CASE WHEN (rental_status = \'pending\' OR (rental_status = \'active\' AND (current_balance > 0 OR payment_status != \'paid\'))) THEN 1 END) as pending_payments,
                COUNT(CASE WHEN termination_request_status = \'pending\' THEN 1 END) as pending_terminations
            ')
            ->first();

        $pendingPayments = (int) ($stallRentalCounts?->pending_payments ?? 0);
        $pendingTerminations = (int) ($stallRentalCounts?->pending_terminations ?? 0);

        // 3. Vendors needing approval
        $pendingVendors = Vendor::query()
            ->where('approval_status', 'pending')
            ->count();

        // 5. Active maintenance tickets awaiting supervisor/staff action
        $pendingMaintenance = MaintenanceTicket::query()
            ->whereIn('status', ['pending', 'in_progress'])
            ->count();

        return [
            'rentalApplications' => $pendingRentalApplications,
            'paymentTransactions' => $pendingPayments,
            'manageVendors' => $pendingVendors,
            'contractTerminations' => $pendingTerminations,
            'maintenanceTickets' => $pendingMaintenance,
        ];
    }

    /**
     * Badge counts for Head role.
     *
     * @return array<string, int>
     */
    protected function getHeadBadges(): array
    {
        $pendingMaintenance = MaintenanceTicket::query()
            ->whereIn('status', ['pending', 'in_progress'])
            ->count();

        return [
            'manageUsers' => 0,
            'maintenanceTickets' => $pendingMaintenance,
        ];
    }

    /**
     * Badge counts for Revenue Clerk Collector role.
     *
     * @return array<string, int|string>
     */
    protected function getRccBadges(): array
    {
        // 1. Pending security deposits (rentals awaiting initial deposit payment)
        $pendingDeposits = StallRental::query()
            ->where('rental_status', 'pending')
            ->whereHas('vendor')
            ->count();

        // 2. Overdue payments (active tenancies with overdue status or overdue unpaid bills)
        $overduePayments = StallRental::query()
            ->where('rental_status', 'active')
            ->where(function ($query) {
                $query->where('payment_status', 'overdue')
                    ->orWhereHas('rentalBills', function ($b) {
                        $b->where(function ($sub) {
                            $sub->where('status', 'overdue')
                                ->orWhere(function ($due) {
                                    $due->whereIn('status', ['pending', 'partial'])
                                        ->where('due_date', '<', now()->startOfDay());
                                });
                        });
                    });
            })
            ->whereHas('vendor')
            ->count();

        // Priority: Red ('urgent') for overdue dues, Amber ('warning') for pending security deposits
        if ($overduePayments > 0) {
            $paymentTransactionsCount = $overduePayments;
            $paymentTransactionsVariant = 'urgent';
        } elseif ($pendingDeposits > 0) {
            $paymentTransactionsCount = $pendingDeposits;
            $paymentTransactionsVariant = 'warning';
        } else {
            $paymentTransactionsCount = 0;
            $paymentTransactionsVariant = 'default';
        }

        return [
            'pendingDeposits' => $pendingDeposits,
            'overduePayments' => $overduePayments,
            'paymentTransactions' => $paymentTransactionsCount,
            'paymentTransactionsVariant' => $paymentTransactionsVariant,
        ];
    }

    /**
     * Badge counts for Vendor role.
     *
     * @return array<string, int>
     */
    protected function getVendorBadges(User $user): array
    {
        $vendor = $user->vendor;
        if (! $vendor) {
            return [];
        }

        $activeTickets = MaintenanceTicket::query()
            ->where('vendor_id', $vendor->vendor_id)
            ->whereIn('status', ['pending', 'in_progress'])
            ->count();

        return [
            'maintenanceTickets' => $activeTickets,
        ];
    }
}
