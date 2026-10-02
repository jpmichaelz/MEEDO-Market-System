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

                // Concurrency Lock: Lock vendor row to prevent double-click / simultaneous submission race conditions
                Vendor::where('vendor_id', $vendor->vendor_id)->lockForUpdate()->first();

                // Unpaid approved stall gate: vendor cannot apply for another stall if they have an approved stall waiting for security deposit
                $unpaidApprovedRental = StallRental::where('vendor_id', $vendor->vendor_id)
                    ->where('rental_status', 'pending')
                    ->with('stall')
                    ->first();

                if ($unpaidApprovedRental) {
                    $stallNum = $unpaidApprovedRental->stall?->stall_number ?? 'assigned stall';
                    Log::error("❌ Vendor {$vendor->vendor_id} has unpaid approved rental for stall {$stallNum}");

                    return response()->json([
                        'success' => false,
                        'message' => "You have an approved stall reservation (Stall #{$stallNum}) awaiting security deposit payment. Please settle your security deposit at the Market Revenue Collector office first before applying for another stall.",
                    ], 409);
                }

                // Resolve input stall identifiers (supports both single selectedStall and array selectedStalls)
                $stallInputs = $request->has('selectedStalls') && is_array($request->selectedStalls) && count($request->selectedStalls) > 0
                    ? array_values(array_unique(array_filter($request->selectedStalls)))
                    : (array) ($request->selectedStall ? [$request->selectedStall] : []);

                if (empty($stallInputs)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Please select at least one stall from the map.',
                    ], 422);
                }

                // Application cap: check if pendingCount + new selections exceed maximum allowed
                $pendingCount = RentalApplication::where('vendor_id', $vendor->vendor_id)
                    ->awaitingReview()
                    ->count();

                $maxApplications = (int) config('meedo.max_simultaneous_applications', 3);
                if ($pendingCount + count($stallInputs) > $maxApplications) {
                    $remaining = max(0, $maxApplications - $pendingCount);
                    $errMsg = $remaining === 0
                        ? "You have reached the maximum limit of {$maxApplications} pending applications awaiting review. Please wait for the Market Supervisor to review your existing submissions."
                        : "You can only submit up to {$maxApplications} pending applications. You currently have {$pendingCount} pending, so you can only apply for {$remaining} more stall(s).";

                    Log::error("❌ Vendor {$vendor->vendor_id} exceeded application limit: {$pendingCount} + ".count($stallInputs)." > {$maxApplications}");

                    return response()->json([
                        'success' => false,
                        'message' => $errMsg,
                    ], 409);
                }

                // Resolve and lock all requested stalls, verifying availability and absence of duplicate applications
                $lockedStalls = [];
                foreach ($stallInputs as $stallId) {
                    Log::info('🔍 Looking for stall: '.$stallId);

                    // First try to find by stall_id if numeric
                    $stall = is_numeric($stallId) ? Stall::find($stallId) : null;

                    // If not found, try by exact stall_number or svg_cell_id match
                    if (! $stall) {
                        $stall = Stall::where('stall_number', $stallId)->orWhere('svg_cell_id', $stallId)->first();
                    }

                    // If still not found, try with "GYM-" prefix
                    if (! $stall) {
                        $stall = Stall::where('stall_number', 'GYM-'.$stallId)->first();
                    }

                    if (! $stall) {
                        Log::error('❌ Stall not found: '.$stallId);

                        return response()->json([
                            'success' => false,
                            'message' => "Selected stall {$stallId} was not found. Please re-select a stall from the map.",
                        ], 404);
                    }

                    // Double-check stall availability with database lock
                    $lockedStall = Stall::lockForUpdate()->find($stall->stall_id);
                    if (! $lockedStall || $lockedStall->status !== 'available') {
                        Log::error('❌ Stall not available (double-check): '.$stallId.' - Status: '.$lockedStall?->status);

                        $stallLabel = $lockedStall?->stall_number ?? $stallId;

                        return response()->json([
                            'success' => false,
                            'message' => "Stall {$stallLabel} is no longer available. Another vendor may have just rented it. Please select a different stall.",
                            'stall_id' => $stallId,
                            'current_status' => $lockedStall?->status,
                        ], 409);
                    }

                    // Check if vendor already has an active application for this exact stall
                    $alreadyApplied = RentalApplication::where('vendor_id', $vendor->vendor_id)
                        ->where('stall_id', $lockedStall->stall_id)
                        ->awaitingReview()
                        ->exists();

                    if ($alreadyApplied) {
                        Log::error("❌ Vendor {$vendor->vendor_id} already has an active application for stall: {$lockedStall->stall_id}");

                        return response()->json([
                            'success' => false,
                            'message' => "You already have an active application submitted for Stall #{$lockedStall->stall_number}.",
                            'stall_id' => $stallId,
                        ], 409);
                    }

                    $lockedStalls[] = $lockedStall;
                }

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

                $createdApplications = [];
                $vendorName = $vendor->full_name ?: ($request->name ?? $user->username);

                foreach ($lockedStalls as $lockedStall) {
                    // Create rental application with all form details
                    $app = RentalApplication::create([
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

                    $createdApplications[] = $app;
                }

                $firstApp = $createdApplications[0];
                $appCount = count($createdApplications);

                // Notify all Market Supervisors (+ Head) about the application(s) - send ONCE
                if ($appCount > 1) {
                    $stallNumbers = collect($lockedStalls)->pluck('stall_number')->all();
                    app(NotificationService::class)->sendToRole(
                        new ApplicationSubmittedNotification($vendorName, $stallNumbers, $appCount),
                        UserRole::SUPERVISOR->value
                    );
                } else {
                    app(NotificationService::class)->sendToRole(
                        new ApplicationSubmittedNotification($vendorName, $lockedStalls[0]->stall_number, 1),
                        UserRole::SUPERVISOR->value
                    );
                }

                // Return JSON response for modal
                return response()->json([
                    'success' => true,
                    'message' => $appCount > 1
                        ? "{$appCount} applications submitted successfully!"
                        : 'Application submitted successfully!',
                    'application_id' => $firstApp->application_id,
                    'application_ids' => collect($createdApplications)->pluck('application_id'),
                    'stall_number' => $lockedStalls[0]->stall_number,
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
