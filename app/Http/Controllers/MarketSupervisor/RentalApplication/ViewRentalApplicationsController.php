<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\RentalApplication;
use App\Enums\UserRole;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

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

        // Query rental applications with vendor and stall relationships
        $query = RentalApplication::with(['vendor', 'stall', 'reviewer'])
            ->join('vendors', 'rental_applications.vendor_id', '=', 'vendors.vendor_id')
            ->select('rental_applications.*');

        // Apply search filter
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('vendors.first_name', 'like', '%' . $request->search . '%')
                    ->orWhere('vendors.last_name', 'like', '%' . $request->search . '%')
                    ->orWhere('rental_applications.application_status', 'like', '%' . $request->search . '%');
            });
        }

        // Apply application_status filter (default to pending)
        $applicationStatus = $request->application_status ?? 'pending';
        $query->where('rental_applications.application_status', $applicationStatus);

        // Apply sorting
        if ($request->sort) {
            $query->orderBy('rental_applications.submitted_at', $request->sort);
        } else {
            $query->orderBy('rental_applications.submitted_at', 'desc');
        }

        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->header('Accept') === 'application/json';

        // Transform data to match frontend rental application interface
        $transformApplications = function ($applications) {
            return $applications->getCollection()->map(function ($application) {
                $vendor = $application->vendor;
                $user = \App\Models\User::find($vendor->user_id);
                
                return [
                    'application_id' => $application->application_id,
                    'application_status' => $application->application_status,
                    'submitted_at' => $application->submitted_at,
                    'reviewed_at' => $application->reviewed_at,
                    'rejection_reason' => $application->rejection_reason,
                    'notes' => $application->notes,
                    'vendor' => [
                        'vendor_id' => $vendor->vendor_id,
                        'user_id' => $vendor->user_id,
                        'first_name' => $vendor->first_name,
                        'last_name' => $vendor->last_name,
                        'email' => $vendor->email,
                        'contact_number' => $vendor->contact_number,
                        'address' => $vendor->address ?? 'N/A',
                        'approval_status' => $vendor->approval_status,
                        'account_status' => $vendor->account_status,
                    ],
                    'stall' => [
                        'stall_id' => $application->stall?->stall_id,
                        'stall_number' => $application->stall?->stall_number,
                        'rental_rate' => $application->stall?->rental_rate,
                        'status' => $application->stall?->status,
                        'establishment' => $application->stall?->establishment,
                    ],
                    'reviewer' => $application->reviewer ? [
                        'user_id' => $application->reviewer->user_id,
                        'username' => $application->reviewer->username,
                    ] : null,
                    'created_at' => $application->created_at,
                ];
            });
        };

        if ($isApiRequest) {
            $paginated = $query->paginate(10);
            $paginated->setCollection($transformApplications($paginated));
            return response()->json($paginated);
        }

        $paginated = $query->paginate(10);
        $paginated->setCollection($transformApplications($paginated));

        return Inertia::render('Market-Supervisor/Rental-applications/Index', [
            'initialApplications' => $paginated,
        ]);
    }
}
