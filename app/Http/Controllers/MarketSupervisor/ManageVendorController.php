<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Enums\UserRole;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class ManageVendorController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Start with base query - only vendors
        $query = User::with(['vendor', 'vendor.letterOfIntent'])->where('role', UserRole::VENDOR);

        // Apply search filter
        if ($request->search) {
            $query->where(function ($q) use ($request) {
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
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with(['vendor', 'vendor.letterOfIntent'])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        return response()->json($vendor);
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
     * Update vendor approval status.
     */
    public function updateApproval(Request $request, string $id)
    {
        \Log::info('updateApproval called', ['id' => $id, 'approval_status' => $request->approval_status]);
        
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            \Log::error('Unauthorized access attempt', ['user_id' => $auth->user_id, 'role' => $auth->role]);
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with('vendor')->where('role', UserRole::VENDOR)->findOrFail($id);
        
        $request->validate([
            'approval_status' => 'required|in:approved,pending',
        ]);

        if ($vendor->vendor) {
            $vendor->vendor->approval_status = $request->approval_status;
            $vendor->vendor->save();
            \Log::info('Approval status updated', ['vendor_id' => $vendor->user_id, 'new_status' => $vendor->vendor->approval_status]);
        } else {
            \Log::error('Vendor record not found', ['user_id' => $vendor->user_id]);
        }

        // Return back with a success message for Inertia
        return back()->with('success', 'Approval status updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
