<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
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

        // Only vendors who have submitted an application (e.g., have address filled)
        $query = User::leftJoin('vendors', 'users.user_id', '=', 'vendors.user_id')
            ->with(['vendor'])
            ->where('users.role', UserRole::VENDOR->value)
            ->whereNotNull('vendors.address') 
            ->select('users.*');

        // Apply search filter
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('users.email', 'like', '%' . $request->search . '%')
                    ->orWhere('vendors.first_name', 'like', '%' . $request->search . '%')
                    ->orWhere('vendors.last_name', 'like', '%' . $request->search . '%');
            });
        }

        // Apply approval_status filter
        $approvalStatus = $request->approval_status ?? 'pending';
        $query->where('vendors.approval_status', $approvalStatus);

        // Apply sorting
        if ($request->sort) {
            $query->orderByRaw('CASE 
                WHEN vendors.first_name IS NOT NULL THEN vendors.first_name 
                ELSE users.username 
            END ' . $request->sort);
        } else {
            $query->orderBy('users.created_at', 'desc');
        }

        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->header('Accept') === 'application/json';

        if ($isApiRequest) {
            return response()->json($query->paginate(10));
        }

        return Inertia::render('Market-Supervisor/Rental-applications/Index', [
            'initialApplications' => $query->paginate(10),
        ]);
    }
}
