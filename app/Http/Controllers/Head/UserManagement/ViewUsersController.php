<?php

namespace App\Http\Controllers\Head\UserManagement;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ViewUsersController extends Controller
{
    /**
     * Display the manage users page or return JSON data for API requests.
     */
    public function __invoke(Request $request)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        // Start with base query
        $query = User::with('vendor')->whereIn('role', [UserRole::VENDOR, UserRole::SUPERVISOR, UserRole::REVENUE_CLERK_COLLECTOR]);

        // Apply search filter
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('first_name', 'like', '%' . $request->search . '%')
                  ->orWhere('last_name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        // Apply role filter
        if ($request->role) {
            $query->where('role', $request->role);
        }

        // Check if this is a filtered API request from our React component
        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' && 
                       $request->header('Accept') === 'application/json';
        $hasFilters = $request->hasAny(['search', 'role', 'supervisor_id']);
        
        if ($hasFilters && $isApiRequest) {
            return response()->json($query->paginate(10));
        }

        // For regular page requests, return the Inertia page with initial data
        return Inertia::render('Head/Manage-Users/Index', [
            'initialUsers' => $query->paginate(10),
        ]);
    }
}
