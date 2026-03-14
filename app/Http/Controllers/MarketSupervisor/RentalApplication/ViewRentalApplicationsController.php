<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\StallRental;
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

        // Query actual rental applications, not just users
        $query = StallRental::with(['vendor', 'stall'])
            ->join('vendors', 'stall_rentals.vendor_id', '=', 'vendors.vendor_id')
            ->select('stall_rentals.*');

        // Apply search filter
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('vendors.first_name', 'like', '%' . $request->search . '%')
                    ->orWhere('vendors.last_name', 'like', '%' . $request->search . '%');
            });
        }

        // Apply approval_status filter
        $approvalStatus = $request->approval_status ?? 'pending';
        $query->where('vendors.approval_status', $approvalStatus);

        // Apply sorting
        if ($request->sort) {
            $query->orderBy('stall_rentals.created_at', $request->sort);
        } else {
            $query->orderBy('stall_rentals.created_at', 'desc');
        }

        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->header('Accept') === 'application/json';

        // Transform data to match frontend vendor interface
        $transformApplications = function ($applications) {
            return $applications->getCollection()->map(function ($rental) {
                $vendor = $rental->vendor;
                $user = \App\Models\User::find($vendor->user_id);
                
                return [
                    'user_id' => $vendor->user_id,
                    'first_name' => $vendor->first_name,
                    'last_name' => $vendor->last_name,
                    'email' => $user?->email ?? '',
                    'contact_number' => $vendor->contact_number,
                    'role' => $user?->role?->value ?? 'vendor',
                    'image_url' => $user?->image_url ?? '',
                    'vendor' => [
                        'first_name' => $vendor->first_name,
                        'last_name' => $vendor->last_name,
                        'contact' => $vendor->contact_number,
                        'email' => $user?->email ?? '',
                        'address' => $vendor->address ?? 'N/A',
                        'approval_status' => $vendor->approval_status ?? 'pending',
                        'stall_name' => $rental->stall?->stall_number,
                        'stall_number' => $rental->stall?->stall_number,
                    ],
                    'created_at' => $rental->created_at,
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
