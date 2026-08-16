<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Observers\Logs\VendorLogObserver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DeleteRentalApplicationController extends Controller
{
    /**
     * Delete a rental application belonging to the authenticated vendor.
     */
    public function __invoke(Request $request, int $applicationId)
    {
        try {
            // Get the authenticated vendor's user ID
            $userId = Auth::id();

            // Find the rental application with eager loading and vendor ownership check
            $rentalApplication = RentalApplication::with([
                'vendor:user_id,vendor_id,first_name,last_name',
                'stall:stall_id,stall_number,status',
            ])
                ->where('application_id', $applicationId)
                ->whereHas('vendor', function ($query) use ($userId) {
                    $query->where('user_id', $userId);
                })
                ->first();

            if (! $rentalApplication) {
                if ($request->header('X-Inertia')) {
                    return back()->with('error', 'Rental application not found or you do not have permission to delete it.');
                }

                return response()->json([
                    'success' => false,
                    'message' => 'Rental application not found or you do not have permission to delete it.',
                ], 404);
            }

            // Check if application can be deleted (draft, pending, cancelled, or rejected applications)
            if (! in_array($rentalApplication->application_status, ['draft', 'pending', 'cancelled', 'rejected'])) {
                if ($request->header('X-Inertia')) {
                    return back()->with('error', 'Cannot delete application that is active, under review, or approved.');
                }

                return response()->json([
                    'success' => false,
                    'message' => 'Cannot delete application that is active, under review, or approved.',
                ], 422);
            }

            // Use database transaction for data integrity
            DB::transaction(function () use ($rentalApplication) {
                VendorLogObserver::deletedRentalApplication($rentalApplication);

                // Delete the application
                $rentalApplication->delete();
            });

            if ($request->header('X-Inertia')) {
                return redirect()->back()->with('success', 'Rental application deleted successfully.');
            }

            return response()->json([
                'success' => true,
                'message' => 'Rental application deleted successfully.',
                'data' => [
                    'application_id' => $applicationId,
                    'deleted_at' => now()->toISOString(),
                ],
            ]);
        } catch (\Exception $e) {
            if ($request->header('X-Inertia')) {
                return back()->with('error', 'An error occurred while deleting the rental application.');
            }

            return response()->json([
                'success' => false,
                'message' => 'An error occurred while deleting the rental application.',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal server error',
            ], 500);
        }
    }
}
