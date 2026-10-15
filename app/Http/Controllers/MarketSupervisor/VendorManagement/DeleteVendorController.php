<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\LetterOfIntent;
use App\Models\MaintenanceTicket;
use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DeleteVendorController extends Controller
{
    /**
     * Soft delete (archive) the specified vendor.
     */
    public function destroy(Request $request, string $id): JsonResponse|RedirectResponse
    {
        $auth = Auth::user();

        if (! in_array($auth->role, [UserRole::SUPERVISOR, UserRole::HEAD], true)) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        $user = User::with(['vendor.stallRentals.stall'])->where('role', UserRole::VENDOR)->findOrFail($id);

        if ($user->vendor) {
            $hasActiveTenancies = $user->vendor->stallRentals()
                ->whereIn('rental_status', ['active', 'pending'])
                ->exists();

            if ($hasActiveTenancies) {
                $msg = 'Cannot archive vendor while they hold active or reserved stalls. Please process a contract termination first.';
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'message' => $msg], 422);
                }

                return back()->with('error', $msg);
            }
        }

        try {
            DB::transaction(function () use ($user, $auth) {
                if ($user->vendor) {
                    // Soft delete all remaining vendor rentals
                    foreach ($user->vendor->stallRentals as $rental) {
                        $rental->delete();
                    }

                    $user->vendor->delete();
                }

                $user->delete();

                ActivityLogger::log(
                    action: 'delete',
                    subjectType: User::class,
                    subjectId: $user->user_id,
                    description: "Archived vendor {$user->username} (User #{$user->user_id})",
                    user: $auth
                );
            });

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Vendor archived successfully. Records have been preserved in the Archive.',
                    'vendor_id' => $id,
                ]);
            }

            return back()->with('success', 'Vendor archived successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to archive vendor: '.$e->getMessage(), ['user_id' => $id]);

            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Failed to archive vendor: '.$e->getMessage()], 500);
            }

            return back()->with('error', 'Failed to archive vendor.');
        }
    }

    /**
     * Restore a soft-deleted (archived) vendor.
     */
    public function restore(Request $request, string $id): JsonResponse|RedirectResponse
    {
        $auth = Auth::user();

        if (! in_array($auth->role, [UserRole::SUPERVISOR, UserRole::HEAD], true)) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        $user = User::onlyTrashed()
            ->with(['vendor' => fn ($q) => $q->withTrashed()])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        try {
            DB::transaction(function () use ($user, $auth) {
                $user->restore();

                if ($user->vendor) {
                    $user->vendor->restore();
                    StallRental::onlyTrashed()
                        ->where('vendor_id', $user->vendor->vendor_id)
                        ->restore();
                }

                ActivityLogger::log(
                    action: 'update',
                    subjectType: User::class,
                    subjectId: $user->user_id,
                    description: "Restored archived vendor {$user->username} (User #{$user->user_id})",
                    user: $auth
                );
            });

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Vendor restored successfully.',
                    'vendor_id' => $id,
                ]);
            }

            return back()->with('success', 'Vendor restored successfully.');
        } catch (\Exception $e) {
            Log::error('Failed to restore vendor: '.$e->getMessage(), ['user_id' => $id]);

            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Failed to restore vendor: '.$e->getMessage()], 500);
            }

            return back()->with('error', 'Failed to restore vendor.');
        }
    }

    /**
     * Permanently delete a vendor and all historical records (Hard Delete).
     */
    public function forceDelete(Request $request, string $id): JsonResponse|RedirectResponse
    {
        $auth = Auth::user();

        if (! in_array($auth->role, [UserRole::SUPERVISOR, UserRole::HEAD], true)) {
            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        $user = User::withTrashed()
            ->with(['vendor' => fn ($q) => $q->withTrashed()])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        if ($user->vendor) {
            $hasActiveTenancies = StallRental::where('vendor_id', $user->vendor->vendor_id)
                ->whereIn('rental_status', ['active', 'pending'])
                ->exists();

            if ($hasActiveTenancies) {
                $msg = 'Cannot permanently delete vendor while they hold active or reserved stalls. Please process a contract termination first.';
                if ($request->expectsJson()) {
                    return response()->json(['success' => false, 'message' => $msg], 422);
                }

                return back()->with('error', $msg);
            }
        }

        $username = $user->username;
        $userId = $user->user_id;

        try {
            DB::transaction(function () use ($user, $auth, $username, $userId) {
                if ($user->vendor) {
                    $vendor = $user->vendor;
                    $rentals = StallRental::withTrashed()->where('vendor_id', $vendor->vendor_id)->get();

                    foreach ($rentals as $rental) {
                        RentalPayment::withTrashed()->where('rental_id', $rental->rental_id)->forceDelete();
                        RentalBill::withTrashed()->where('rental_id', $rental->rental_id)->forceDelete();
                        $rental->forceDelete();
                    }

                    RentalApplication::where('vendor_id', $vendor->vendor_id)->delete();
                    MaintenanceTicket::where('vendor_id', $vendor->vendor_id)->delete();
                    LetterOfIntent::where('vendor_id', $vendor->vendor_id)->delete();
                    $vendor->forceDelete();
                }

                $user->forceDelete();

                ActivityLogger::log(
                    action: 'delete',
                    subjectType: User::class,
                    subjectId: $userId,
                    description: "Permanently purged vendor {$username} (User #{$userId})",
                    user: $auth
                );
            });

            if ($request->expectsJson()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Vendor permanently deleted.',
                    'vendor_id' => $id,
                ]);
            }

            return back()->with('success', 'Vendor permanently deleted.');
        } catch (\Exception $e) {
            Log::error('Failed to permanently delete vendor: '.$e->getMessage(), ['user_id' => $id]);

            if ($request->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Failed to permanently delete vendor: '.$e->getMessage()], 500);
            }

            return back()->with('error', 'Failed to permanently delete vendor.');
        }
    }
}
