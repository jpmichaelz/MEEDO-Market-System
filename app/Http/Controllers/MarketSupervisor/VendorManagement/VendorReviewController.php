<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Actions\MarketSupervisor\VendorReview\ApproveLoiStepAction;
use App\Actions\MarketSupervisor\VendorReview\ApproveProfileStepAction;
use App\Actions\MarketSupervisor\VendorReview\ResetLoiAttemptsAction;
use App\Actions\MarketSupervisor\VendorReview\SendBackLoiStepAction;
use App\Actions\MarketSupervisor\VendorReview\SendBackProfileStepAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\MarketSupervisorRequest\ApproveVendorLoiRequest;
use App\Http\Requests\MarketSupervisorRequest\ApproveVendorProfileRequest;
use App\Http\Requests\MarketSupervisorRequest\ResetVendorLoiAttemptsRequest;
use App\Http\Requests\MarketSupervisorRequest\SendBackVendorLoiRequest;
use App\Http\Requests\MarketSupervisorRequest\SendBackVendorProfileRequest;
use App\Models\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class VendorReviewController extends Controller
{
    /**
     * Helper to resolve vendor model by vendor_id or user_id.
     */
    protected function resolveVendor(string $id): Vendor
    {
        return Vendor::with(['user', 'letterOfIntent'])
            ->where('vendor_id', $id)
            ->first()
            ?? Vendor::with(['user', 'letterOfIntent'])
                ->where('user_id', $id)
                ->firstOrFail();
    }

    /**
     * Step 1: Approve Vendor Profile.
     */
    public function approveProfile(
        ApproveVendorProfileRequest $request,
        string $id,
        ApproveProfileStepAction $action
    ): JsonResponse|RedirectResponse {
        $vendor = $this->resolveVendor($id);
        $updated = $action->execute($vendor, Auth::user(), $request->input('notes'));

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Profile step approved successfully. LOI step is now unlocked.',
                'vendor' => $updated,
            ]);
        }

        return back()->with('success', 'Profile step approved successfully. LOI step is now unlocked.');
    }

    /**
     * Step 1: Send Back Profile for Changes.
     */
    public function sendBackProfile(
        SendBackVendorProfileRequest $request,
        string $id,
        SendBackProfileStepAction $action
    ): JsonResponse|RedirectResponse {
        $vendor = $this->resolveVendor($id);
        $updated = $action->execute($vendor, Auth::user(), $request->input('notes'));

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Profile changes requested from vendor.',
                'vendor' => $updated,
            ]);
        }

        return back()->with('success', 'Profile changes requested from vendor.');
    }

    /**
     * Step 2: Approve Letter of Intent (Final Activation).
     */
    public function approveLoi(
        ApproveVendorLoiRequest $request,
        string $id,
        ApproveLoiStepAction $action
    ): JsonResponse|RedirectResponse {
        $vendor = $this->resolveVendor($id);
        $updated = $action->execute($vendor, Auth::user(), $request->input('notes'));

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Letter of Intent approved. Vendor account is now fully active!',
                'vendor' => $updated,
            ]);
        }

        return back()->with('success', 'Letter of Intent approved. Vendor account is now fully active!');
    }

    /**
     * Step 2: Request LOI Revision.
     */
    public function sendBackLoi(
        SendBackVendorLoiRequest $request,
        string $id,
        SendBackLoiStepAction $action
    ): JsonResponse|RedirectResponse {
        $vendor = $this->resolveVendor($id);
        $updated = $action->execute($vendor, Auth::user(), $request->input('notes'));

        $isCapped = $updated->approval_status === 'needs_in_person_visit';
        $message = $isCapped
            ? 'Vendor has reached the 3-attempt cap. Status set to Needs In-Person Visit.'
            : 'LOI revision requested. Vendor may upload a new signed LOI.';

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => $message,
                'vendor' => $updated,
            ]);
        }

        return back()->with('success', $message);
    }

    /**
     * Reset LOI revision attempts for capped vendors.
     */
    public function resetLoiAttempts(
        ResetVendorLoiAttemptsRequest $request,
        string $id,
        ResetLoiAttemptsAction $action
    ): JsonResponse|RedirectResponse {
        $vendor = $this->resolveVendor($id);
        $updated = $action->execute($vendor, Auth::user(), $request->input('notes'));

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'LOI upload attempts have been reset for this vendor.',
                'vendor' => $updated,
            ]);
        }

        return back()->with('success', 'LOI upload attempts have been reset for this vendor.');
    }
}
