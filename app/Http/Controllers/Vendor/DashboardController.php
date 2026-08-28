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

        $activeRental = null;
        $pendingRental = null;
        $latestApplication = null;
        $currentStatus = 'approved_without_application';
        $statusDetails = [];

        $billingSummary = [
            'current_balance' => 0,
            'overdue_bills_count' => 0,
            'total_paid' => 0,
        ];

        if ($user && $vendor) {
            // Get active rental if exists
            $activeRental = $vendor->stallRentals()
                ->with(['stall.establishment', 'stall.section'])
                ->where('rental_status', 'active')
                ->where('end_date', '>=', now())
                ->first();

            // Get pending rental (reserved stall awaiting deposit)
            $pendingRental = $vendor->stallRentals()
                ->with(['stall.establishment', 'stall.section'])
                ->where('rental_status', 'pending')
                ->whereNotNull('security_deposit_due_at')
                ->latest('rental_id')
                ->first();

            // Get latest pending/under-review application, or recent cancelled/rejected application
            $latestPendingApp = $vendor->rentalApplications()
                ->with(['stall.establishment'])
                ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
                ->latest('application_id')
                ->first();

            $latestApplication = $latestPendingApp ?? $vendor->rentalApplications()
                ->with(['stall.establishment'])
                ->whereIn('application_status', ['cancelled', 'rejected'])
                ->latest('application_id')
                ->first();

            $pendingApplicationsCount = $vendor->rentalApplications()
                ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
                ->count();

            $pendingApplicationDetails = null;
            if ($latestApplication) {
                $competingCount = RentalApplication::where('stall_id', $latestApplication->stall_id)
                    ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
                    ->count();

                $pendingApplicationDetails = [
                    'application_id' => $latestApplication->application_id,
                    'application_status' => $latestApplication->application_status,
                    'submitted_at' => $latestApplication->submitted_at ? $latestApplication->submitted_at->toDateTimeString() : null,
                    'stall_number' => $latestApplication->stall->stall_number ?? 'Unknown',
                    'establishment_name' => $latestApplication->stall->establishment->name ?? 'Market',
                    'has_conflict' => $competingCount > 1,
                    'scheduled_raffle_at' => $latestApplication->scheduled_raffle_at ?? null,
                    'rejection_reason' => $latestApplication->rejection_reason ?? null,
                ];
            }

            if ($pendingRental) {
                $currentStatus = 'application_approved_pending_deposit';

                $dueAt = $pendingRental->security_deposit_due_at;
                $hoursRemaining = $dueAt ? max(0, now()->diffInHours($dueAt, false)) : 0;
                $daysRemaining = $dueAt ? max(0, now()->diffInDays($dueAt, false)) : 0;

                $statusDetails = [
                    'rental_id' => $pendingRental->rental_id,
                    'stall_number' => $pendingRental->stall->stall_number ?? 'Unknown',
                    'establishment_name' => $pendingRental->stall->establishment->name ?? 'Market',
                    'section_name' => $pendingRental->stall->section->section_name ?? 'N/A',
                    'monthly_rent' => (float) $pendingRental->monthly_rent,
                    'security_deposit_due_at' => $dueAt ? $dueAt->toDateTimeString() : null,
                    'hours_remaining' => $hoursRemaining,
                    'days_remaining' => $daysRemaining,
                ];

                // Also record active rental billing summary if vendor has active rental
                if ($activeRental) {
                    $billingSummary['current_balance'] = (float) $activeRental->current_balance;
                    $billingSummary['overdue_bills_count'] = $activeRental->getOverdueBills()->count();
                }
            } elseif ($activeRental) {
                $currentStatus = 'occupied_active_lease';

                // Get next bill due date if exists
                $nextBill = $activeRental->rentalBills()
                    ->where('status', 'unpaid')
                    ->orderBy('due_date', 'asc')
                    ->first();

                $statusDetails = [
                    'rental_id' => $activeRental->rental_id,
                    'stall_number' => $activeRental->stall->stall_number ?? 'Unknown',
                    'establishment_name' => $activeRental->stall->establishment->name ?? 'Market',
                    'section_name' => $activeRental->stall->section->section_name ?? 'N/A',
                    'rental_status' => $activeRental->rental_status,
                    'monthly_rent' => (float) $activeRental->monthly_rent,
                    'payment_status' => $activeRental->payment_status ?? 'unpaid',
                    'end_date' => $activeRental->end_date->toDateString(),
                    'next_bill_due_date' => $nextBill ? $nextBill->due_date->toDateString() : null,
                ];

                // Get billing summary
                $billingSummary['current_balance'] = (float) $activeRental->current_balance;
                $billingSummary['overdue_bills_count'] = $activeRental->getOverdueBills()->count();
            } elseif ($pendingApplicationDetails) {
                $appStatus = $pendingApplicationDetails['application_status'];
                $currentStatus = in_array($appStatus, ['cancelled', 'rejected']) ? $appStatus : 'application_pending';
                $statusDetails = $pendingApplicationDetails;
            }

            // Get total paid
            $billingSummary['total_paid'] = (float) $vendor->stallRentals->flatMap->rentalPayments->sum('amount');
        }

        return Inertia::render('Vendor/Dashboard', [
            'auth' => [
                'user' => $user,
            ],
            'current_status' => $currentStatus,
            'status_details' => $statusDetails,
            'pending_application_details' => $pendingApplicationDetails,
            'pending_applications_count' => $pendingApplicationsCount ?? 0,
            'billing_summary' => $billingSummary,
        ]);
    }
}
