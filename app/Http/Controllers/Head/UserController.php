<?php

namespace App\Http\Controllers\Head;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    /**
     * Display the manage users page or return JSON data for API requests.
     */
    public function index(Request $request)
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

        // Apply supervisor filter (filter vendors by their supervisor)
        // Temporarily disabled until supervisor_id column is added to vendors table
        // if ($request->supervisor_id) {
        //     $query->whereHas('vendor', function($q) use ($request) {
        //         $q->where('supervisor_id', $request->supervisor_id);
        //     });
        // }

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

    /**
     * Display the specified user.
     */
    public function show(string $id)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::HEAD) {
            abort(403, 'Unauthorized action.');
        }

        $user = User::with('vendor', 'staff')->findOrFail($id);
        return response()->json($user);
    }
}
