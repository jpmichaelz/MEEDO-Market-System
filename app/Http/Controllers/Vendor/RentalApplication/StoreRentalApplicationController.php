<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRentalApplicationRequest;
use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Notifications\ApplicationSubmittedNotification;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class StoreRentalApplicationController extends Controller
{
    /**
     * Handle submission of rental application.
     */
    public function __invoke(StoreRentalApplicationRequest $request)
    {
        // Use database transaction to prevent race conditions
        return DB::transaction(function () use ($request) {
            try {
                // Get authenticated user
                $user = Auth::user();
                if (! $user) {
                    Log::error('❌ User not authenticated');

                    return response()->json([
                        'success' => false,
                        'message' => 'User not authenticated',
                    ], 401);
                }

                // Get vendor
                $vendor = Vendor::where('user_id', $user->user_id)->first();
                if (! $vendor) {
                    Log::error('❌ Vendor profile not found for user: '.$user->user_id);

                    return response()->json([
                        'success' => false,
                        'message' => 'Vendor profile not found',
                    ], 404);
                }

                Log::info('✅ Found vendor: '.$vendor->vendor_id.' for user: '.$user->username);

                // Blacklist check: Check if vendor has prior contract termination for non_payment or violation
                // (excludes initial reservation expiry like deposit_expired)
                $hasBlacklistTermination = StallRental::where('vendor_id', $vendor->vendor_id)
                    ->where('rental_status', 'terminated')
                    ->whereIn('termination_reason', ['non_payment', 'violation'])
                    ->where(function ($query) {
                        // Tenancy was active or had an actual occupancy start date/contract
                        $query->whereNotNull('occupancy_start_date')
                            ->orWhere('record_source', '!=', 'online_application');
                    })
                    ->exists();

                if ($hasBlacklistTermination) {
                    Log::error('❌ Vendor is blacklisted due to prior termination for cause: '.$vendor->vendor_id);

                    return response()->json([
                        'success' => false,
                        'message' => 'You are ineligible to apply for new stall rentals due to a previous contract termination for non-payment or violation.',
                    ], 403);
                }

                // Get stall - use the same logic as StallManagementService
                $stallId = $request->selectedStall;
                Log::info('🔍 Looking for stall: '.$stallId);

                // First try to find by stall_id if numeric
                $stall = is_numeric($stallId) ? Stall::find($stallId) : null;
                if ($stall) {
                    Log::info('✅ Found by stall_id: '.$stall->stall_id.' ('.$stall->stall_number.')');
                }

                // If not found, try by exact stall_number or svg_cell_id match
                if (! $stall) {
                    $stall = Stall::where('stall_number', $stallId)->orWhere('svg_cell_id', $stallId)->first();
                    if ($stall) {
                        Log::info('✅ Found by stall_number/svg_cell_id: '.$stall->stall_id.' ('.$stall->stall_number.')');
                    }
                }

                // If still not found, try with "GYM-" prefix
                if (! $stall) {
                    $stallNumber = 'GYM-'.$stallId;
                    $stall = Stall::where('stall_number', $stallNumber)->first();
                    if ($stall) {
                        Log::info('✅ Found by GYM prefix stall_number: '.$stall->stall_id.' ('.$stall->stall_number.')');
                    }
                }

                if (! $stall) {
                    Log::error('❌ Stall not found: '.$stallId);

                    return response()->json([
                        'success' => false,
                        'message' => 'Selected stall was not found. Please re-select a stall from the map.',
                    ], 404);
                }

                // Double-check stall availability with database lock
                $lockedStall = Stall::lockForUpdate()->find($stall->stall_id);
                if (! $lockedStall || $lockedStall->status !== 'available') {
                    Log::error('❌ Stall not available (double-check): '.$stallId.' - Status: '.$lockedStall?->status);

                    return response()->json([
                        'success' => false,
                        'message' => 'Stall is no longer available. Another vendor may have just rented it. Please select a different stall.',
                        'stall_id' => $stallId,
                        'current_status' => $lockedStall?->status,
                    ], 409); // 409 Conflict
                }

                Log::info('✅ Found stall: '.$lockedStall->stall_id.' ('.$lockedStall->stall_number.') - Status: '.$lockedStall->status.' - Establishment ID: '.$lockedStall->establishment_id);

                $incomeInput = $request->annualGrossIncome;
                $numericIncome = null;
                if (is_numeric($incomeInput)) {
                    $numericIncome = (float) $incomeInput;
                } elseif (is_string($incomeInput)) {
                    switch ($incomeInput) {
                        case 'below_200k':
                            $numericIncome = 199999;
                            break;
                        case '200k_400k':
                            $numericIncome = 300000;
                            break;
                        case 'above_400k':
                            $numericIncome = 400001;
                            break;
                        default:
                            $cleaned = preg_replace('/[^0-9.]/', '', $incomeInput);
                            $numericIncome = $cleaned !== '' ? (float) $cleaned : 0;
                            break;
                    }
                }

                // Update vendor profile with personal details from rental application
                $vendor->update([
                    'address' => $request->address,
                    'birthdate' => $request->birthdate,
                    'sex' => $request->sex,
                    'residence' => $request->residence,
                    'civil_status' => $request->civilStatus,
                    'occupation' => $request->occupation,
                    'annual_gross_income' => $numericIncome ?? $request->annualGrossIncome,
                    'contact_number' => $request->contact_number,
                ]);

                Log::info('✅ Vendor profile updated with personal details');

                // Check if vendor already has an active application for this exact stall
                $alreadyApplied = RentalApplication::where('vendor_id', $vendor->vendor_id)
                    ->where('stall_id', $lockedStall->stall_id)
                    ->whereIn('application_status', ['pending', 'under_review'])
                    ->exists();

                if ($alreadyApplied) {
                    Log::error('❌ Vendor already has an active application for this stall: '.$vendor->vendor_id.' - Stall: '.$lockedStall->stall_id);

                    return response()->json([
                        'success' => false,
                        'message' => 'You already have an active application submitted for this stall.',
                        'stall_id' => $stallId,
                    ], 409);
                }

                // Create rental application with all form details
                $application = RentalApplication::create([
                    'vendor_id' => $vendor->vendor_id,
                    'stall_id' => $lockedStall->stall_id,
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
                        'submitted_at' => now()->toDateTimeString(),
                    ]),
                ]);

                // Notify all Market Supervisors (+ Head) about the new application
                $vendorName = $vendor->full_name ?: ($request->name ?? $user->username);
                $stallNumber = $lockedStall->stall_number;

                app(NotificationService::class)->sendToRole(
                    new ApplicationSubmittedNotification($vendorName, $stallNumber),
                    UserRole::SUPERVISOR->value
                );

                // Return JSON response for modal
                return response()->json([
                    'success' => true,
                    'message' => 'Application submitted successfully!',
                    'application_id' => $application->application_id,
                    'stall_number' => $lockedStall->stall_number,
                ]);

            } catch (\Exception $e) {
                Log::error('❌❌❌ RENTAL APPLICATION FAILED: '.$e->getMessage());

                return response()->json([
                    'success' => false,
                    'message' => 'Submission failed: '.$e->getMessage(),
                ], 400);
            }
        });
    }
}
