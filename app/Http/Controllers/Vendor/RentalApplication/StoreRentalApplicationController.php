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
        Log::info('🔥🔥🔥 RENTAL APPLICATION CONTROLLER CALLED 🔥🔥🔥');
        Log::info('User: ' . (Auth::user() ? Auth::user()->username : 'Not authenticated'));
        Log::info('Request data: ' . json_encode($request->all()));
        
        try {
            // Get authenticated user
            $user = Auth::user();
            if (!$user) {
                Log::error('❌ User not authenticated');
                return back()->with('error', 'User not authenticated');
            }

            // Get vendor
            $vendor = Vendor::where('user_id', $user->user_id)->first();
            if (!$vendor) {
                Log::error('❌ Vendor profile not found for user: ' . $user->user_id);
                return back()->with('error', 'Vendor profile not found');
            }

            Log::info('✅ Found vendor: ' . $vendor->vendor_id . ' for user: ' . $user->username);

            // Get stall - try by stall_id first, then by stall_number (for gym stalls)
            $stallId = $request->selectedStall;
            Log::info('🔍 Looking for stall: ' . $stallId);
            
            // First try to find by stall_id (if it's a numeric ID)
            $stall = Stall::find($stallId);
            
            // If not found, try by stall_number (for gym stalls like "1" -> "GYM-1")
            if (!$stall) {
                $stallNumber = 'GYM-' . $stallId;
                $stall = Stall::where('stall_number', $stallNumber)->first();
            }
            
            if (!$stall || $stall->status !== 'available') {
                Log::error('❌ Stall not available: ' . $stallId);
                return back()->with('error', 'Stall not available');
            }

            Log::info('✅ Found stall: ' . $stall->stall_id . ' (' . $stall->stall_number . ')');

            // Update vendor profile with personal details from rental application
            $vendor->update([
                'address' => $request->address,
                'birthdate' => $request->birthdate,
                'sex' => $request->sex,
                'residence' => $request->residence,
                'civil_status' => $request->civilStatus,
                'occupation' => $request->occupation,
                'annual_gross_income' => $request->annualGrossIncome,
                'contact_number' => $request->contact_number,
            ]);
            
            Log::info('✅ Vendor profile updated with personal details');

            // Create rental application with all form details
            $application = RentalApplication::create([
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $stall->stall_id,
                'application_status' => 'pending',
                'submitted_at' => now(),
                'notes' => json_encode([
                    'name' => $request->name,
                    'address' => $request->address,
                    'birthdate' => $request->birthdate,
                    'sex' => $request->sex,
                    'residence' => $request->residence,
                    'civilStatus' => $request->civilStatus,
                    'occupation' => $request->occupation,
                    'annualGrossIncome' => $request->annualGrossIncome,
                    'contact_number' => $request->contact_number,
                    'submitted_by' => $user->username,
                    'submitted_at' => now()->toDateTimeString()
                ]),
            ]);

            Log::info('✅✅✅ RENTAL APPLICATION CREATED: ' . $application->application_id . ' ✅✅✅');

            // Update stall status
            $stall->update(['status' => 'reserved']);
            Log::info('✅ Stall status updated to reserved');

            return back()->with('success', 'Application submitted successfully!');

        } catch (\Exception $e) {
            Log::error('❌❌❌ RENTAL APPLICATION FAILED: ' . $e->getMessage());
            return back()->with('error', 'Submission failed: ' . $e->getMessage());
        }
    }
}
