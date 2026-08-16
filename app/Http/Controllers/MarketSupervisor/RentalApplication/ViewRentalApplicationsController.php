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

        // Compute conflict groups: stalls with 2+ pending or under_review applications
        $conflictGroupsQuery = RentalApplication::with(['vendor', 'stall.establishment'])
            ->whereIn('application_status', ['pending', 'under_review'])
            ->get()
            ->groupBy('stall_id')
            ->filter(fn ($apps) => $apps->count() >= 2);

        $conflictStallIds = $conflictGroupsQuery->keys()->toArray();

        // Get rental applications with eager loaded relationships (excluding conflict stalls)
        $applications = RentalApplication::with(['vendor.user', 'stall.section', 'stall.establishment'])
            ->when(! empty($conflictStallIds), function ($query) use ($conflictStallIds) {
                $query->whereNotIn('stall_id', $conflictStallIds);
            })
            ->orderBy('submitted_at', 'desc')
            ->paginate(10);

        // Simple transformation for frontend using eager loaded data
        $transformed = $applications->getCollection()->map(function ($app) {
            return [
                'application_id' => $app->application_id,
                'application_status' => $app->application_status,
                'submitted_at' => $app->submitted_at,
                'reviewed_at' => $app->reviewed_at,
                'reviewed_by' => $app->reviewed_by,
                'rejection_reason' => $app->rejection_reason,
                'scheduled_raffle_at' => $app->scheduled_raffle_at ? $app->scheduled_raffle_at->toIso8601String() : null,
                'notes' => $app->notes,
                'vendor' => [
                    'vendor_id' => $app->vendor->vendor_id,
                    'user_id' => $app->vendor->user_id,
                    'first_name' => $app->vendor->first_name,
                    'last_name' => $app->vendor->last_name,
                    'email' => $app->vendor->email,
                    'contact_number' => $app->vendor->contact_number,
                    'address' => $app->vendor->address,
                    'birthdate' => $app->vendor->birthdate,
                    'age' => $app->vendor->age,
                    'sex' => $app->vendor->sex,
                    'residence' => $app->vendor->residence,
                    'civil_status' => $app->vendor->civil_status,
                    'occupation' => $app->vendor->occupation,
                    'annual_gross_income' => $app->vendor->annual_gross_income,
                    'approval_status' => $app->vendor->approval_status,
                    'account_status' => $app->vendor->account_status,
                ],
                'stall' => [
                    'stall_id' => $app->stall->stall_id,
                    'stall_number' => $app->stall->stall_number,
                    'rental_rate' => $app->stall->rental_rate,
                    'establishment' => $app->stall->establishment->name ?? 'N/A',
                    'status' => $app->stall->status,
                ],
            ];
        });

        $applications->setCollection($transformed);

        $conflictGroups = $conflictGroupsQuery
            ->map(function ($apps, $stallId) {
                $firstApp = $apps->first();

                return [
                    'stall_id' => $stallId,
                    'stall_number' => $firstApp->stall->stall_number ?? 'N/A',
                    'establishment' => $firstApp->stall->establishment->name ?? 'N/A',
                    'competing_count' => $apps->count(),
                    'applications' => $apps->map(fn ($app) => [
                        'application_id' => $app->application_id,
                        'stall_id' => $app->stall_id,
                        'application_status' => $app->application_status,
                        'submitted_at' => $app->submitted_at,
                        'scheduled_raffle_at' => $app->scheduled_raffle_at ? $app->scheduled_raffle_at->toIso8601String() : null,
                        'notes' => $app->notes,
                        'vendor' => [
                            'vendor_id' => $app->vendor->vendor_id,
                            'user_id' => $app->vendor->user_id,
                            'first_name' => $app->vendor->first_name,
                            'last_name' => $app->vendor->last_name,
                            'email' => $app->vendor->email,
                            'contact_number' => $app->vendor->contact_number,
                            'address' => $app->vendor->address,
                            'birthdate' => $app->vendor->birthdate,
                            'age' => $app->vendor->age,
                            'sex' => $app->vendor->sex,
                            'residence' => $app->vendor->residence,
                            'civil_status' => $app->vendor->civil_status,
                            'occupation' => $app->vendor->occupation,
                            'annual_gross_income' => $app->vendor->annual_gross_income,
                            'approval_status' => $app->vendor->approval_status,
                            'account_status' => $app->vendor->account_status,
                        ],
                        'stall' => [
                            'stall_id' => $app->stall->stall_id,
                            'stall_number' => $app->stall->stall_number,
                            'rental_rate' => $app->stall->rental_rate,
                            'establishment' => $app->stall->establishment->name ?? 'N/A',
                            'status' => $app->stall->status,
                        ],
                    ])->values()->toArray(),
                ];
            })
            ->values()
            ->toArray();

        // Check if this is a paginated AJAX request from frontend filtering
        $isAjaxRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->has('page');

        if ($isAjaxRequest) {
            return response()->json([
                'applications' => $applications,
                'conflictGroups' => $conflictGroups,
            ]);
        }

        return Inertia::render('Market-Supervisor/Rental-applications/Index', [
            'initialApplications' => Inertia::defer(fn () => $applications),
            'conflictGroups' => $conflictGroups,
        ]);
    }
}
