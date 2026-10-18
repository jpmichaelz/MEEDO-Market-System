<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\UpdateRentalApplicationRequest;
use App\Models\RentalApplication;
use App\Notifications\TenancyCreatedRccNotification;
use App\Services\HttpSmsService;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ApproveRentalApplicationController extends Controller
{
    /**
     * Approve a rental application.
     */
    public function __invoke(
        UpdateRentalApplicationRequest $request,
        $id,
        ApproveRentalApplicationAndCreateTenancy $approveAction
    ) {
        $auth = Auth::user();

        if (! $auth || $auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $validated = $request->validated();
        $rentalApplication = RentalApplication::findOrFail($id);

        try {
            $approveAction->execute(
                $rentalApplication,
                $auth,
                $validated['occupancy_start_date'] ?? now()->toDateString(),
                $validated['notes'] ?? null
            );

            $vendor = $rentalApplication->vendor;
            $vendorName = $vendor?->first_name ? trim(($vendor->first_name ?? '').' '.($vendor->last_name ?? '')) : ($vendor?->full_name ?? 'Vendor');
            $stallNumber = $rentalApplication->stall?->stall_number ?? 'assigned stall';
            $rentalRate = (float) ($rentalApplication->stall?->rental_rate ?? 0);

            if ($vendor && $vendor->contact_number) {
                $firstName = $vendor->first_name ?? $vendor->full_name ?? 'Vendor';
                $smsMessage = "Hello {$firstName}! 🎉 Your rental application for {$stallNumber} has been approved by the Market Supervisor! Please pay your security deposit within 7 days (1 week) to confirm your stall occupancy.";
                app(HttpSmsService::class)->send($vendor->contact_number, $smsMessage);
            }

            // Notify all RCC users (+ Head) about the pending security deposit
            app(NotificationService::class)->sendToRole(
                new TenancyCreatedRccNotification($vendorName, $stallNumber, $rentalRate),
                UserRole::REVENUE_CLERK_COLLECTOR->value
            );

            Log::info('Rental application approved by supervisor', [
                'application_id' => $rentalApplication->application_id,
                'approved_by' => $auth->user_id,
            ]);

            if ($request->wantsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Application approved successfully.',
                ]);
            }

            return back()->with('success', 'Application approved successfully.');
        } catch (\Exception $e) {
            Log::error('Error approving rental application', [
                'application_id' => $rentalApplication->application_id,
                'error' => $e->getMessage(),
            ]);

            if ($request->wantsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => $e->getMessage(),
                ], 400);
            }

            return back()->with('error', $e->getMessage());
        }
    }
}
