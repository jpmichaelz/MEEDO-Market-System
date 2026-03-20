<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\LetterOfIntent;
use App\Enums\UserRole;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\NotificationController;

class VendorController extends Controller
{
    /**
     * Display a listing of vendors.
     */
    public function index(Request $request)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        // Start with base query - only vendors, with left join to include vendors without vendor records
        $query = User::leftJoin('vendors', 'users.user_id', '=', 'vendors.user_id')
            ->leftJoin('rental_applications', 'rental_applications.vendor_id', '=', 'vendors.vendor_id')
            ->leftJoin('stalls', 'stalls.stall_id', '=', 'rental_applications.stall_id')
            ->with(['vendor', 'vendor.letterOfIntent.reviewer'])
            ->where('role', UserRole::VENDOR)
            ->select('users.*', 'vendors.contact_number', 'vendors.first_name as vendor_first_name', 'vendors.last_name as vendor_last_name', 'vendors.address', 'vendors.birthdate', 'vendors.sex', 'vendors.residence', 'vendors.civil_status', 'vendors.occupation', 'vendors.annual_gross_income', 'vendors.account_status', 'vendors.approval_status', 'vendors.rejection_reason', 
                'stalls.stall_number', 'stalls.establishment', 'rental_applications.application_status as rental_status',
                DB::raw('TIMESTAMPDIFF(YEAR, vendors.birthdate, CURDATE()) as age'));

        // Apply search filter (search in users table and vendors table)
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('vendors.email', 'like', '%' . $request->search . '%')
                    ->orWhere('vendors.first_name', 'like', '%' . $request->search . '%')
                    ->orWhere('vendors.last_name', 'like', '%' . $request->search . '%');
            });
        }

        // Apply approval_status filter
        if ($request->approval_status) {
            $query->where('vendors.approval_status', $request->approval_status);
        }

        // Apply sorting by vendor's first_name (fallback to username if no vendor record)
        if ($request->sort) {
            $query->orderByRaw('CASE 
                WHEN vendors.first_name IS NOT NULL THEN vendors.first_name 
                ELSE users.username 
            END ' . $request->sort);
        }

        // Check if this is a filtered API request from our React component
        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->header('Accept') === 'application/json';
        $hasFilters = $request->hasAny(['search', 'sort', 'approval_status']);

        if ($hasFilters && $isApiRequest) {
            return response()->json($query->paginate(10));
        }

        // For regular page requests, return the Inertia page with initial data
        return Inertia::render('Market-Supervisor/Manage-vendors/Index', [
            'initialVendors' => $query->paginate(10),
        ]);
    }

    /**
     * Display the specified vendor.
     */
    public function show(string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with(['vendor', 'vendor.letterOfIntent.reviewer'])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        return response()->json($vendor);
    }

    /**
     * Reject the vendor's letter of intent.
     */
    public function rejectLetterOfIntent(Request $request, string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $request->validate([
            'rejection_reason' => 'nullable|string|max:1000',
        ]);

        $vendor = User::with(['vendor', 'vendor.letterOfIntent'])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        // Use database transaction to ensure data consistency
        DB::transaction(function () use ($vendor, $request, $auth) {
            // Update vendor status and rejection reason
            if ($vendor->vendor) {
                $vendor->vendor->update([
                    'approval_status' => 'rejected',
                    'rejection_reason' => $request->rejection_reason,
                ]);
            }

            // Delete the letter of intent record to allow re-upload
            if ($vendor->vendor && $vendor->vendor->letterOfIntent) {
                $vendor->vendor->letterOfIntent()->delete();
            }

            // Send database notification to vendor about rejection
            $vendorName = $vendor->vendor->first_name . ' ' . $vendor->vendor->last_name;
            $rejectionReason = $request->rejection_reason ?: 'Your letter of intent was not approved. Please review requirements and submit a new one.';
            
            $vendor->notify(new \App\Notifications\VendorRejectedAlert($vendorName, $rejectionReason));
            
            \Log::info('Vendor rejection database notification sent', [
                'vendor_id' => $vendor->user_id, 
                'vendor_name' => $vendorName,
                'rejection_reason' => $rejectionReason
            ]);
        });

        // Return Inertia-compatible redirect instead of raw JSON
        return back()->with('success', 'Letter of intent rejected successfully');
    }
}
