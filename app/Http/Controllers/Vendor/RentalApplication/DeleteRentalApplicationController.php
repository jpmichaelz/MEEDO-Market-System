<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DeleteRentalApplicationController extends Controller
{
    /**
     * Delete a rental application belonging to the authenticated vendor.
     * 
     * @param Request $request
     * @param int $applicationId
     * @return JsonResponse
     */
    public function __invoke(Request $request, int $applicationId): JsonResponse
    {
        try {
            // Get the authenticated vendor's user ID
            $userId = Auth::id();
            
            // Find the rental application with eager loading and vendor ownership check
            $rentalApplication = RentalApplication::with([
                'vendor:user_id,vendor_id,first_name,last_name',
                'stall:stall_id,stall_number,status'
            ])
            ->where('application_id', $applicationId)
            ->whereHas('vendor', function ($query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->first();
            
            if (!$rentalApplication) {
                return response()->json([
                    'success' => false,
                    'message' => 'Rental application not found or you do not have permission to delete it.'
                ], 404);
            }
            
            // Check if application can be deleted (only draft or pending applications)
            if (!in_array($rentalApplication->application_status, ['draft', 'pending'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Cannot delete application that is already under review, approved, or rejected.'
                ], 422);
            }
            
            // Use database transaction for data integrity
            DB::transaction(function () use ($rentalApplication) {
                // Log the deletion before removing
                activity()
                    ->causedBy(Auth::user())
                    ->performedOn($rentalApplication)
                    ->withProperties([
                        'application_id' => $rentalApplication->application_id,
                        'vendor_id' => $rentalApplication->vendor_id,
                        'stall_id' => $rentalApplication->stall_id,
                        'status' => $rentalApplication->application_status
                    ])
                    ->log('Deleted rental application');
                
                // Delete the application
                $rentalApplication->delete();
            });
            
            return response()->json([
                'success' => true,
                'message' => 'Rental application deleted successfully.',
                'data' => [
                    'application_id' => $applicationId,
                    'deleted_at' => now()->toISOString()
                ]
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'An error occurred while deleting the rental application.',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal server error'
            ], 500);
        }
    }
}
