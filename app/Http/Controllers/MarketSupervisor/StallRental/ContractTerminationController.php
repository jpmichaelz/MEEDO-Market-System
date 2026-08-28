<?php

namespace App\Http\Controllers\MarketSupervisor\StallRental;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\StallRental;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ContractTerminationController extends Controller
{
    /**
     * Display the contract terminations management dashboard.
     */
    public function index(Request $request): Response
    {
        $user = Auth::user();
        if ($user->role !== UserRole::SUPERVISOR && $user->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        // 1. Pending Termination Requests (vendor-initiated)
        $pendingRequests = StallRental::with([
            'vendor.user',
            'stall.establishment',
            'stall.section',
        ])
            ->where('termination_request_status', 'pending')
            ->orderBy('termination_requested_at', 'desc')
            ->get()
            ->map(function (StallRental $rental) {
                return [
                    'rental_id' => $rental->rental_id,
                    'stall_id' => $rental->stall_id,
                    'stall_number' => $rental->stall?->stall_number ?? 'N/A',
                    'establishment_name' => $rental->stall?->establishment?->name ?? 'Public Market',
                    'section_name' => $rental->stall?->section?->name,
                    'vendor_id' => $rental->vendor_id,
                    'vendor_name' => trim(($rental->vendor?->first_name ?? '').' '.($rental->vendor?->last_name ?? '')) ?: ($rental->vendor?->user?->name ?? 'Unknown Vendor'),
                    'vendor_contact' => $rental->vendor?->contact_number ?? $rental->vendor?->user?->contact_number,
                    'vendor_email' => $rental->vendor?->user?->email,
                    'requested_at' => $rental->termination_requested_at ? $rental->termination_requested_at->format('M d, Y g:i A') : 'N/A',
                    'reason' => $rental->termination_reason ?? 'voluntary',
                    'notes' => $rental->termination_notes,
                    'monthly_rent' => (float) $rental->monthly_rent,
                    'outstanding_balance' => (float) $rental->calculateOutstandingBalance(),
                    'start_date' => $rental->start_date ? $rental->start_date->format('M d, Y') : 'N/A',
                ];
            });

        // 2. Active Leases (for supervisor force-termination)
        $activeRentals = StallRental::with([
            'vendor.user',
            'stall.establishment',
            'stall.section',
        ])
            ->where('rental_status', 'active')
            ->orderBy('stall_id', 'asc')
            ->get()
            ->map(function (StallRental $rental) {
                return [
                    'rental_id' => $rental->rental_id,
                    'stall_id' => $rental->stall_id,
                    'stall_number' => $rental->stall?->stall_number ?? 'N/A',
                    'establishment_name' => $rental->stall?->establishment?->name ?? 'Public Market',
                    'section_name' => $rental->stall?->section?->name,
                    'vendor_id' => $rental->vendor_id,
                    'vendor_name' => trim(($rental->vendor?->first_name ?? '').' '.($rental->vendor?->last_name ?? '')) ?: ($rental->vendor?->user?->name ?? 'Unknown Vendor'),
                    'vendor_contact' => $rental->vendor?->contact_number ?? $rental->vendor?->user?->contact_number,
                    'vendor_email' => $rental->vendor?->user?->email,
                    'monthly_rent' => (float) $rental->monthly_rent,
                    'outstanding_balance' => (float) $rental->calculateOutstandingBalance(),
                    'has_balance' => $rental->calculateOutstandingBalance() > 0,
                    'start_date' => $rental->start_date ? $rental->start_date->format('M d, Y') : 'N/A',
                    'end_date' => $rental->end_date ? $rental->end_date->format('M d, Y') : 'N/A',
                    'has_pending_request' => $rental->termination_request_status === 'pending',
                ];
            });

        // 3. Terminated Contracts Archive
        $terminatedRentals = StallRental::with([
            'vendor.user',
            'stall.establishment',
            'stall.section',
            'terminatedByUser',
        ])
            ->where('rental_status', 'terminated')
            ->orderBy('terminated_at', 'desc')
            ->get()
            ->map(function (StallRental $rental) {
                return [
                    'rental_id' => $rental->rental_id,
                    'stall_id' => $rental->stall_id,
                    'stall_number' => $rental->stall?->stall_number ?? 'N/A',
                    'establishment_name' => $rental->stall?->establishment?->name ?? 'Public Market',
                    'section_name' => $rental->stall?->section?->name,
                    'vendor_id' => $rental->vendor_id,
                    'vendor_name' => trim(($rental->vendor?->first_name ?? '').' '.($rental->vendor?->last_name ?? '')) ?: ($rental->vendor?->user?->name ?? 'Unknown Vendor'),
                    'vendor_contact' => $rental->vendor?->contact_number ?? $rental->vendor?->user?->contact_number,
                    'vendor_email' => $rental->vendor?->user?->email,
                    'monthly_rent' => (float) $rental->monthly_rent,
                    'start_date' => $rental->start_date ? $rental->start_date->format('M d, Y') : 'N/A',
                    'terminated_at' => $rental->terminated_at ? $rental->terminated_at->format('M d, Y g:i A') : 'N/A',
                    'termination_reason' => $rental->termination_reason ?? 'administrative',
                    'termination_notes' => $rental->termination_notes,
                    'terminated_by_name' => $rental->terminatedByUser?->name ?? 'Market Supervisor',
                    'balance_override' => (bool) $rental->balance_override,
                    'balance_override_notes' => $rental->balance_override_notes,
                ];
            });

        return Inertia::render('Market-Supervisor/Contract-terminations/Index', [
            'pendingRequests' => $pendingRequests,
            'activeRentals' => $activeRentals,
            'terminatedRentals' => $terminatedRentals,
            'metrics' => [
                'pending_count' => $pendingRequests->count(),
                'active_count' => $activeRentals->count(),
                'terminated_count' => $terminatedRentals->count(),
            ],
        ]);
    }
}
