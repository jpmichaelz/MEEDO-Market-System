<?php

namespace App\Http\Controllers\MarketSupervisor\RentalApplication;

use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\UpdateRentalApplicationRequest;
use App\Models\RentalApplication;
use App\Services\HttpSmsService;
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
            if ($vendor && $vendor->contact_number) {
                $firstName = $vendor->first_name ?? $vendor->full_name ?? 'Vendor';
                $stallNumber = $rentalApplication->stall?->stall_number ?? 'assigned stall';
                $smsMessage = "Hello {$firstName}! 🎉 Your rental application for {$stallNumber} has been approved by the Market Supervisor! Please pay your security deposit within 5 days to confirm your stall occupancy.";
                app(HttpSmsService::class)->send($vendor->contact_number, $smsMessage);
            }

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
