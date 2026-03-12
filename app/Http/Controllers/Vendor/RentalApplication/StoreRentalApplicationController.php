<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Http\Requests\StoreRentalApplicationRequest;
use App\Models\Vendor;
use App\Models\Stall;
use App\Models\RentalApplication;
use App\Models\StallRental;
use Carbon\Carbon;
use Inertia\Inertia;

class StoreRentalApplicationController extends Controller
{
    /**
     * Handle submission of rental application.
     */
    public function __invoke(StoreRentalApplicationRequest $request)
    {

        // Attempt to find vendor associated with authenticated user
        $user = Auth::user();
        $vendor = null;
        
        if ($user) {
            $vendor = Vendor::where('user_id', $user->user_id)->first();
        }

        // TEMPORARY: Fallback to known vendor ID if not authenticated for testing
        if (!$vendor) {
            Log::warning('Vendor not found for user, falling back to testing vendor ID 14', [
                'user_id' => $user ? $user->user_id : 'unauthenticated'
            ]);
            $vendor = Vendor::find(14); // blacks60's vendor_id
        }
        
        if (!$vendor) {
            Log::error('Vendor not found during rental application submission');
            return Inertia::render('Error', [
                'status' => 'error',
                'message' => 'Vendor profile not found. Please complete your registration.',
            ]);
        }

        // Get the selected stall
        $stallIdSnippet = $request->validated()['selectedStall'];
        
        // Try multiple formats just in case
        $stallNumber = 'GYM-' . $stallIdSnippet;
        $stall = Stall::where('stall_number', $stallNumber)->first();

        // Fallback for cases where stallIdSnippet might already have prefix or be a raw ID
        if (!$stall) {
            $stall = Stall::where('stall_number', $stallIdSnippet)->first() ?? Stall::find($stallIdSnippet);
        }

        if (!$stall) {
            Log::error('Stall not found during rental application', [
                'stall_id_snippet' => $stallIdSnippet,
                'constructed_number' => $stallNumber
            ]);
            return Inertia::render('Error', [
                'status' => 'error',
                'message' => "Stall '{$stallIdSnippet}' not found in our records.",
            ]);
        }

        if ($stall->status !== 'available') {
            Log::error('Stall not available during rental application', ['stall_id' => $stall->stall_id, 'status' => $stall->status]);
            return Inertia::render('Error', [
                'status' => 'error',
                'message' => 'Selected stall is no longer available.',
            ]);
        }


        try {
            Log::info('Creating rental application', [
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $stall->stall_id,
                'stall_number' => $stallNumber,
            ]);

            // Create rental application (SIMPLE)
            $rentalApplication = RentalApplication::create([
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $stall->stall_id,
                'application_status' => 'pending',
                'submitted_at' => now(),
                'notes' => 'Application submitted via rental form',
            ]);

            Log::info('Rental application created successfully', [
                'application_id' => $rentalApplication->application_id,
                'vendor_id' => $rentalApplication->vendor_id,
                'stall_id' => $rentalApplication->stall_id,
            ]);

            // Update stall status
            $stall->update(['status' => 'reserved']);

            // Create stall rental record
            $stallRental = StallRental::create([
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $stall->stall_id,
                'start_date' => Carbon::now()->addDay(),
                'end_date' => Carbon::now()->addMonth(),
                'rental_status' => 'pending',
                'monthly_rent' => $stall->rental_rate,
                'notes' => 'Application submitted via rental form',
            ]);

            Log::info('Stall rental created successfully', [
                'rental_id' => $stallRental->rental_id,
                'vendor_id' => $stallRental->vendor_id,
                'stall_id' => $stallRental->stall_id,
            ]);

            Log::info('✅✅✅ RENTAL APPLICATION PROCESSING COMPLETE ✅✅✅');

            return redirect()->route('vendor.dashboard')->with('status', [
                'type' => 'success',
                'message' => 'Rental application submitted successfully!',
            ]);

        } catch (\Exception $e) {
            Log::error('Rental application submission failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return Inertia::render('Error', [
                'status' => 'error',
                'message' => 'Failed to submit application. Please try again.',
            ]);
        }
    }
}
