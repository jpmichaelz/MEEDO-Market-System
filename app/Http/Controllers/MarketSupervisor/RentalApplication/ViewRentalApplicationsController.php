<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ViewRentalApplicationsController extends Controller
{
    /**
     * Display a listing of rental applications.
     */
    public function __invoke(Request $request)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Compute conflict stall IDs directly in DB: stalls with 2+ pending or under_review applications
        $conflictStallIds = RentalApplication::query()
            ->select('stall_id')
            ->whereIn('application_status', ['pending', 'under_review'])
            ->whereNotNull('stall_id')
            ->groupBy('stall_id')
            ->havingRaw('COUNT(*) >= 2')
            ->pluck('stall_id')
            ->toArray();

        // Only fetch full records for stalls that actually have conflicts
        $conflictGroupsQuery = ! empty($conflictStallIds)
            ? RentalApplication::with(['vendor', 'stall.establishment', 'stall.section'])
                ->whereIn('stall_id', $conflictStallIds)
                ->whereIn('application_status', ['pending', 'under_review'])
                ->get()
                ->groupBy('stall_id')
            : collect();

        // Get rental applications with eager loaded relationships (excluding conflict stalls)
        $applications = RentalApplication::with([
            'vendor.user',
            'stall.section',
            'stall.establishment',
            'stall.stallRentals' => function ($query) {
                $query->whereIn('rental_status', ['active', 'pending']);
            },
            'stallRental',
        ])
            ->when(! empty($conflictStallIds), function ($query) use ($conflictStallIds) {
                $query->whereNotIn('stall_id', $conflictStallIds);
            })
            ->orderBy('submitted_at', 'desc')
            ->get();

        // Simple transformation for frontend using eager loaded data
        $transformed = $applications->map(function ($app) {
            $vendor = $app->vendor;
            $stall = $app->stall;

            $isBlocked = false;
            $blockedReason = null;

            if ($app->application_status !== 'approved' && $stall) {
                $existingStallRental = $app->stallRental;
                $activeOrPendingRentals = $stall->stallRentals ?? collect();

                if (in_array($stall->status, ['occupied', 'reserved', 'maintenance'], true)) {
                    $isSelfReserved = ($stall->status === 'reserved'
                        && $existingStallRental
                        && $existingStallRental->rental_status === 'pending');

                    if (! $isSelfReserved) {
                        $isBlocked = true;
                        if ($stall->status === 'reserved') {
                            $holdingRental = $activeOrPendingRentals->firstWhere('rental_status', 'pending');
                            $due = $holdingRental?->security_deposit_due_at;
                            $blockedReason = $due
                                ? "Stall is reserved by another applicant (deposit due {$due->format('M d, Y')})."
                                : 'Stall is currently reserved by another applicant.';
                        } elseif ($stall->status === 'occupied') {
                            $blockedReason = 'Stall is currently occupied by an active tenant.';
                        } else {
                            $blockedReason = "Stall is currently under {$stall->status}.";
                        }
                    }
                }

                if (! $isBlocked) {
                    $competingRentals = $activeOrPendingRentals->when($existingStallRental, function ($c) use ($existingStallRental) {
                        return $c->where('rental_id', '!=', $existingStallRental->rental_id);
                    });

                    if ($competingRentals->isNotEmpty()) {
                        $isBlocked = true;
                        $blockedReason = 'Stall already has an active or pending rental with another vendor.';
                    }
                }
            }

            return [
                'application_id' => $app->application_id,
                'application_status' => $app->application_status,
                'stall_blocked' => $isBlocked,
                'stall_blocked_reason' => $blockedReason,
                'submitted_at' => $app->submitted_at,
                'reviewed_at' => $app->reviewed_at,
                'reviewed_by' => $app->reviewed_by,
                'rejection_reason' => $app->rejection_reason,
                'scheduled_raffle_at' => $app->scheduled_raffle_at ? $app->scheduled_raffle_at->toIso8601String() : null,
                'notes' => $app->notes,
                'vendor' => [
                    'vendor_id' => $vendor?->vendor_id ?? $app->vendor_id,
                    'user_id' => $vendor?->user_id ?? 0,
                    'first_name' => $vendor?->first_name ?? 'Unknown',
                    'last_name' => $vendor?->last_name ?? 'Vendor',
                    'email' => $vendor?->email ?? 'N/A',
                    'contact_number' => $vendor?->contact_number ?? 'N/A',
                    'address' => $vendor?->address ?? 'N/A',
                    'birthdate' => $vendor?->birthdate,
                    'age' => $vendor?->age,
                    'sex' => $vendor?->sex,
                    'residence' => $vendor?->residence,
                    'civil_status' => $vendor?->civil_status,
                    'occupation' => $vendor?->occupation,
                    'annual_gross_income' => $vendor?->annual_gross_income,
                    'approval_status' => $vendor?->approval_status ?? 'pending',
                    'account_status' => $vendor?->account_status ?? 'active',
                ],
                'stall' => [
                    'stall_id' => $stall?->stall_id ?? $app->stall_id,
                    'stall_number' => $stall?->stall_number ?? 'N/A',
                    'rental_rate' => $stall?->rental_rate ?? 0,
                    'establishment' => $stall?->establishment?->name ?? 'N/A',
                    'section' => $stall?->section?->section_name ?? null,
                    'section_name' => $stall?->section?->section_name ?? null,
                    'status' => $stall?->status ?? 'available',
                ],
            ];
        });

        $applicationsData = [
            'data' => $transformed->values()->toArray(),
        ];

        $conflictGroups = $conflictGroupsQuery
            ->map(function ($apps, $stallId) {
                $firstApp = $apps->first();

                return [
                    'stall_id' => $stallId,
                    'stall_number' => $firstApp?->stall?->stall_number ?? 'N/A',
                    'establishment' => $firstApp?->stall?->establishment?->name ?? 'N/A',
                    'competing_count' => $apps->count(),
                    'applications' => $apps->map(function ($app) {
                        $vendor = $app->vendor;
                        $stall = $app->stall;

                        return [
                            'application_id' => $app->application_id,
                            'stall_id' => $app->stall_id,
                            'application_status' => $app->application_status,
                            'submitted_at' => $app->submitted_at,
                            'scheduled_raffle_at' => $app->scheduled_raffle_at ? $app->scheduled_raffle_at->toIso8601String() : null,
                            'notes' => $app->notes,
                            'vendor' => [
                                'vendor_id' => $vendor?->vendor_id ?? $app->vendor_id,
                                'user_id' => $vendor?->user_id ?? 0,
                                'first_name' => $vendor?->first_name ?? 'Unknown',
                                'last_name' => $vendor?->last_name ?? 'Vendor',
                                'email' => $vendor?->email ?? 'N/A',
                                'contact_number' => $vendor?->contact_number ?? 'N/A',
                                'address' => $vendor?->address ?? 'N/A',
                                'birthdate' => $vendor?->birthdate,
                                'age' => $vendor?->age,
                                'sex' => $vendor?->sex,
                                'residence' => $vendor?->residence,
                                'civil_status' => $vendor?->civil_status,
                                'occupation' => $vendor?->occupation,
                                'annual_gross_income' => $vendor?->annual_gross_income,
                                'approval_status' => $vendor?->approval_status ?? 'pending',
                                'account_status' => $vendor?->account_status ?? 'active',
                            ],
                            'stall' => [
                                'stall_id' => $stall?->stall_id ?? $app->stall_id,
                                'stall_number' => $stall?->stall_number ?? 'N/A',
                                'rental_rate' => $stall?->rental_rate ?? 0,
                                'establishment' => $stall?->establishment?->name ?? 'N/A',
                                'section' => $stall?->section?->section_name ?? null,
                                'section_name' => $stall?->section?->section_name ?? null,
                                'status' => $stall?->status ?? 'available',
                            ],
                        ];
                    })->values()->toArray(),
                ];
            })
            ->values()
            ->toArray();

        $metrics = [
            'total' => RentalApplication::count(),
            'pending' => RentalApplication::awaitingReview()->count(),
            'approved' => RentalApplication::where('application_status', 'approved')->count(),
        ];

        // Check if this is a paginated AJAX request from frontend filtering
        $isAjaxRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->has('page');

        if ($isAjaxRequest) {
            return response()->json([
                'applications' => $applicationsData,
                'conflictGroups' => $conflictGroups,
                'metrics' => $metrics,
            ]);
        }

        return Inertia::render('Market-Supervisor/Rental-applications/Index', [
            'initialApplications' => $applicationsData,
            'conflictGroups' => $conflictGroups,
            'metrics' => $metrics,
        ]);
    }
}
