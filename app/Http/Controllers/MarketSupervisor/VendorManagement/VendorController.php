<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\VendorRejectedAlert;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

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
        // Get the most recent rental application per vendor to avoid duplicates
        $latestRentalApps = DB::table('rental_applications')
            ->select('vendor_id', DB::raw('MAX(created_at) as latest_created_at'))
            ->groupBy('vendor_id');

        $query = User::leftJoin('vendors', 'users.user_id', '=', 'vendors.user_id')
            ->leftJoinSub($latestRentalApps, 'latest_rental_apps', 'latest_rental_apps.vendor_id', '=', 'vendors.vendor_id')
            ->leftJoin('rental_applications', function ($join) {
                $join->on('rental_applications.vendor_id', '=', 'vendors.vendor_id')
                    ->on('rental_applications.created_at', '=', 'latest_rental_apps.latest_created_at');
            })
            ->leftJoin('stalls', 'stalls.stall_id', '=', 'rental_applications.stall_id')
            ->leftJoin('establishments', 'establishments.id', '=', 'stalls.establishment_id')
            ->with(['vendor', 'vendor.letterOfIntent.reviewer'])
            ->where('role', UserRole::VENDOR)
            ->select(
                'users.*',
                'vendors.contact_number',
                'vendors.first_name as vendor_first_name',
                'vendors.last_name as vendor_last_name',
                'vendors.address',
                'vendors.birthdate',
                'vendors.sex',
                'vendors.residence',
                'vendors.civil_status',
                'vendors.occupation',
                'vendors.annual_gross_income',
                'vendors.account_status',
                'vendors.approval_status',
                'vendors.rejection_reason',
                'vendors.qr_code',
                'vendors.qr_value',
                'stalls.stall_number',
                'stalls.status as stall_status',
                'establishments.name as establishment',
                'rental_applications.application_status as rental_status',
                DB::raw('TIMESTAMPDIFF(YEAR, vendors.birthdate, CURDATE()) as age')
            );

        // Apply search filter (search in users table and vendors table)
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('vendors.email', 'like', '%'.$request->search.'%')
                    ->orWhere('vendors.first_name', 'like', '%'.$request->search.'%')
                    ->orWhere('vendors.last_name', 'like', '%'.$request->search.'%');
            });
        }

        // Apply approval_status filter
        if ($request->approval_status) {
            $query->where('vendors.approval_status', $request->approval_status);
        }

        // Apply sorting by vendor's first_name (fallback to username if no vendor record)
        if ($request->sort) {
            $sortDirection = in_array(strtolower($request->sort), ['asc', 'desc']) ? strtolower($request->sort) : 'asc';
            $query->orderByRaw('CASE 
                WHEN vendors.first_name IS NOT NULL THEN vendors.first_name 
                ELSE users.username 
            END '.$sortDirection);
        }

        // Check if this is an API request from our React component
        $isApiRequest = $request->header('X-Requested-With') === 'XMLHttpRequest' &&
            $request->header('Accept') === 'application/json';
        $hasFilters = $request->hasAny(['search', 'sort', 'approval_status']);

        if ($isApiRequest) {
            $vendors = $query->paginate(10);

            return response()->json([
                'vendors' => $vendors->items(),
                'pagination' => [
                    'current_page' => $vendors->currentPage(),
                    'last_page' => $vendors->lastPage(),
                    'per_page' => $vendors->perPage(),
                    'total' => $vendors->total(),
                ],
            ]);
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
            ->leftJoin('vendors', 'users.user_id', '=', 'vendors.user_id')
            ->leftJoin('rental_applications', 'rental_applications.vendor_id', '=', 'vendors.vendor_id')
            ->leftJoin('stalls', 'stalls.stall_id', '=', 'rental_applications.stall_id')
            ->leftJoin('establishments', 'establishments.id', '=', 'stalls.establishment_id')
            ->where('role', UserRole::VENDOR)
            ->select(
                'users.*',
                'vendors.contact_number',
                'vendors.first_name as vendor_first_name',
                'vendors.last_name as vendor_last_name',
                'vendors.address',
                'vendors.birthdate',
                'vendors.sex',
                'vendors.residence',
                'vendors.civil_status',
                'vendors.occupation',
                'vendors.annual_gross_income',
                'vendors.account_status',
                'vendors.approval_status',
                'vendors.rejection_reason',
                'vendors.qr_code',
                'vendors.qr_value',
                'stalls.stall_number',
                'stalls.status as stall_status',
                'establishments.name as establishment',
                'rental_applications.application_status as rental_status',
                DB::raw('TIMESTAMPDIFF(YEAR, vendors.birthdate, CURDATE()) as age')
            )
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
            return response()->json(['error' => 'Unauthorized action.'], 403);
        }

        try {
            $request->validate([
                'loi_id' => 'required|integer|exists:letter_of_intent,loi_id',
                'rejection_reason' => 'nullable|string|max:1000',
            ]);
        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'errors' => $e->errors(),
            ], 422);
        }

        $vendor = User::with(['vendor', 'vendor.letterOfIntent'])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        // Verify that the loi_id belongs to this vendor
        if (! $vendor->vendor || ! $vendor->vendor->letterOfIntent || $vendor->vendor->letterOfIntent->loi_id != $request->loi_id) {
            return response()->json([
                'success' => false,
                'error' => 'Letter of Intent not found for this vendor',
            ], 404);
        }

        // Use database transaction to ensure data consistency
        try {
            DB::transaction(function () use ($vendor, $request) {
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
                $vendorName = $vendor->vendor->first_name.' '.$vendor->vendor->last_name;
                $rejectionReason = $request->rejection_reason ?: 'Your letter of intent was not approved. Please review requirements and submit a new one.';

                $vendor->notify(new VendorRejectedAlert($vendorName, $rejectionReason));

                Log::info('Vendor rejection database notification sent', [
                    'vendor_id' => $vendor->user_id,
                    'vendor_name' => $vendorName,
                    'rejection_reason' => $rejectionReason,
                ]);
            });

            // Return JSON response for API compatibility
            return response()->json([
                'success' => true,
                'message' => 'Letter of intent rejected successfully',
            ]);
        } catch (\Exception $e) {
            Log::error('Error rejecting letter of intent: '.$e->getMessage(), [
                'vendor_id' => $id,
                'loi_id' => $request->loi_id,
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'success' => false,
                'error' => 'Failed to reject letter of intent. Please try again.',
            ], 500);
        }
    }
}
