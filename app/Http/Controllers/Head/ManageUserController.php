<?php

namespace App\Http\Controllers\Head;

use App\Models\Staff;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;
use App\Http\Requests\HeadRequest\StoreSupervisorRequest;
use App\Http\Requests\HeadRequest\UpdateUserRequest;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ManageUserController extends Controller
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
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreSupervisorRequest $request)
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {

            // 1️⃣ Create the user
            $user = User::create([
                'first_name'     => $validated['first_name'],
                'last_name'      => $validated['last_name'],
                'email'          => $validated['email'],
                'contact_number' => $validated['contact_number'],
                'password'       => bcrypt($validated['password']),
                'role'           => $validated['role'],
            ]);

            // 2️⃣ Create the staff
            Staff::create([
                'user_id'           => $user->user_id,
                'position'          => $validated['role'] === 'market_supervisor'
                                    ? 'Market Supervisor'
                                    : 'Revenue Clerk Collector',
                'employment_status' => 'active',
            ]);

        });

        return redirect()
            ->route('head.manage-users')
            ->with('success', 'Supervisor created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(User $user)
    {
        return response()->json($user);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        try {
            $validated = $request->validated();
            
            $updateData = [
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'contact_number' => $validated['contact_number'],
                'role' => $validated['role'],
            ];
        
            // Only update password if provided
            if (!empty($validated['password'])) {
                $updateData['password'] = bcrypt($validated['password']);
            }
        
            $user->update($updateData);
        
            return redirect()->route('head.manage-users')->with('success', 'User updated successfully');
        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('User update failed: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Failed to update user: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        $user->delete();

        return redirect()->route('head.manage-users')->with('success', 'User Deleted successfully');
    }
}
