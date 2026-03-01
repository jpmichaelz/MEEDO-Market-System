<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Enums\UserRole;
use Inertia\Inertia;

class ManageVendorController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $auth = auth()->user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Start with base query - only vendors
        $query = User::with('vendor')->where('role', UserRole::VENDOR);

        // Apply search filter
        if ($request->search) {
            $query->where(function($q) use ($request) {
                $q->where('first_name', 'like', '%' . $request->search . '%')
                  ->orWhere('last_name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        // Apply sorting
        if ($request->sort) {
            $query->orderBy('first_name', $request->sort);
        }

        // Check if this is a filtered API request from our React component
        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' && 
                       $request->header('Accept') === 'application/json';
        $hasFilters = $request->hasAny(['search', 'sort']);
        
        if ($hasFilters && $isApiRequest) {
            return response()->json($query->paginate(10));
        }

        // For regular page requests, return the Inertia page with initial data
        return Inertia::render('Market-Supervisor/Manage-vendors/Index', [
            'initialVendors' => $query->paginate(10),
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
    public function store(Request $request)
    {
        //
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
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
