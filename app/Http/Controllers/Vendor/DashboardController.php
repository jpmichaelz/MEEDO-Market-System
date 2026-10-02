<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    //
    public function index()
    {
        $user = User::with([
            'vendor.stallRentals.stall.establishment',
            'vendor.stallRentals.stall.section',
            'vendor.stallRentals.rentalPayments',
            'vendor.rentalApplications.stall.establishment',
        ])->find(Auth::id());
        $vendor = $user?->vendor;

        $activeStallsData = [];
        $pendingDepositsData = [];
        $activeApplicationsData = [];
        $historicalApplicationsData = [];

        $billingSummary = [
            'current_balance' => 0.0,
            'overdue_bills_count' => 0,
            'total_paid' => 0.0,
            'active_stalls_count' => 0,
        ];

        $currentStatus = 'approved_without_application';
        $statusDetails = [];

        if ($user && $vendor) {
            // 1. Fetch ALL active rentals (multi-stall support)
            $activeRentals = $vendor->stallRentals()
                ->with(['stall.establishment', 'stall.section', 'rentalBills'])
                ->where('rental_status', 'active')
                ->where('end_date', '>=', now())
                ->get();

            $billingSummary['active_stalls_count'] = $activeRentals->count();

            foreach ($activeRentals as $rental) {
                $nextBill = $rental->rentalBills
                    ->where('status', 'unpaid')
                    ->sortBy('due_date')
                    ->first();

                $activeStallsData[] = [
                    'rental_id' => $rental->rental_id,
                    'stall_id' => $rental->stall_id,
                    'stall_number' => $rental->stall?->stall_number ?? 'Unknown',
                    'establishment_name' => $rental->stall?->establishment?->name ?? 'Market',
                    'section_name' => $rental->stall?->section?->section_name ?? 'N/A',
                    'rental_status' => $rental->rental_status,
                    'monthly_rent' => (float) $rental->monthly_rent,
                    'current_balance' => (float) $rental->current_balance,
                    'payment_status' => $rental->payment_status ?? 'unpaid',
                    'start_date' => $rental->start_date?->toDateString(),
                    'end_date' => $rental->end_date?->toDateString(),
                    'next_bill_due_date' => $nextBill ? $nextBill->due_date?->toDateString() : null,
                ];

                $billingSummary['current_balance'] += (float) $rental->current_balance;
                $billingSummary['overdue_bills_count'] += $rental->getOverdueBills()->count();
            }

            // 2. Fetch pending rentals (stalls reserved awaiting security deposit)
            $pendingRentals = $vendor->stallRentals()
                ->with(['stall.establishment', 'stall.section'])
                ->where('rental_status', 'pending')
                ->latest('rental_id')
                ->get();

            foreach ($pendingRentals as $pRental) {
                $dueAt = $pRental->security_deposit_due_at;
                $hoursRemaining = $dueAt ? max(0, now()->diffInHours($dueAt, false)) : 0;
                $daysRemaining = $dueAt ? max(0, now()->diffInDays($dueAt, false)) : 0;

                $pendingDepositsData[] = [
                    'rental_id' => $pRental->rental_id,
                    'stall_id' => $pRental->stall_id,
                    'stall_number' => $pRental->stall?->stall_number ?? 'Unknown',
                    'establishment_name' => $pRental->stall?->establishment?->name ?? 'Market',
                    'section_name' => $pRental->stall?->section?->section_name ?? 'N/A',
                    'monthly_rent' => (float) $pRental->monthly_rent,
                    'security_deposit_due_at' => $dueAt ? $dueAt->toDateTimeString() : null,
                    'hours_remaining' => $hoursRemaining,
                    'days_remaining' => $daysRemaining,
                ];
            }

            // 3. Fetch active pending/under-review applications
            $pendingApps = $vendor->rentalApplications()
                ->with(['stall.establishment', 'stall.section'])
                ->whereIn('application_status', ['pending', 'under_review'])
                ->latest('application_id')
                ->get();

            foreach ($pendingApps as $app) {
                $competingCount = RentalApplication::where('stall_id', $app->stall_id)
                    ->whereIn('application_status', ['pending', 'under_review'])
                    ->count();

                $activeApplicationsData[] = [
                    'application_id' => $app->application_id,
                    'stall_id' => $app->stall_id,
                    'application_status' => $app->application_status,
                    'submitted_at' => $app->submitted_at ? $app->submitted_at->toDateTimeString() : null,
                    'stall_number' => $app->stall?->stall_number ?? 'Unknown',
                    'establishment_name' => $app->stall?->establishment?->name ?? 'Market',
                    'section_name' => $app->stall?->section?->section_name ?? 'N/A',
                    'has_conflict' => $competingCount > 1,
                    'competing_count' => $competingCount,
                    'scheduled_raffle_at' => $app->scheduled_raffle_at ? $app->scheduled_raffle_at->toDateTimeString() : null,
                ];
            }

            // 4. Fetch recent historical applications (rejected / cancelled)
            $historicalApps = $vendor->rentalApplications()
                ->with(['stall.establishment', 'stall.section'])
                ->whereIn('application_status', ['cancelled', 'rejected'])
                ->latest('application_id')
                ->take(5)
                ->get();

            foreach ($historicalApps as $hApp) {
                $historicalApplicationsData[] = [
                    'application_id' => $hApp->application_id,
                    'stall_id' => $hApp->stall_id,
                    'application_status' => $hApp->application_status,
                    'stall_number' => $hApp->stall?->stall_number ?? 'Unknown',
                    'establishment_name' => $hApp->stall?->establishment?->name ?? 'Market',
                    'rejection_reason' => $hApp->rejection_reason,
                    'reviewed_at' => $hApp->reviewed_at ? $hApp->reviewed_at->toDateTimeString() : null,
                ];
            }

            // 5. Total Paid Calculation
            $billingSummary['total_paid'] = (float) $vendor->stallRentals->flatMap->rentalPayments->where('status', '!=', 'voided')->sum('amount');

            // 6. Compute primary single-status for backward compatibility with legacy sub-cards
            if (! empty($pendingDepositsData)) {
                $currentStatus = 'application_approved_pending_deposit';
                $statusDetails = $pendingDepositsData[0];
            } elseif (! empty($activeStallsData)) {
                $currentStatus = 'occupied_active_lease';
                $statusDetails = $activeStallsData[0];
            } elseif (! empty($activeApplicationsData)) {
                $currentStatus = 'application_pending';
                $statusDetails = $activeApplicationsData[0];
            } elseif (! empty($historicalApplicationsData)) {
                $currentStatus = $historicalApplicationsData[0]['application_status'];
                $statusDetails = $historicalApplicationsData[0];
            }
        }

        $primaryPendingApp = $activeApplicationsData[0] ?? null;

        return Inertia::render('Vendor/Dashboard', [
            'current_status' => $currentStatus,
            'status_details' => $statusDetails,
            'active_stalls' => $activeStallsData,
            'pending_deposits' => $pendingDepositsData,
            'active_applications' => $activeApplicationsData,
            'historical_applications' => $historicalApplicationsData,
            'pending_application_details' => $primaryPendingApp,
            'pending_applications_count' => count($activeApplicationsData),
            'billing_summary' => $billingSummary,
        ]);
    }
}
