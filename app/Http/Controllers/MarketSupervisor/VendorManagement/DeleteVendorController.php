<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Cache\DashboardCacheService;
use Illuminate\Support\Facades\Auth;

class DeleteVendorController extends Controller
{
    /**
     * Remove the specified vendor from storage.
     */
    public function destroy(string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            if (request()->expectsJson()) {
                return response()->json(['success' => false, 'message' => 'Unauthorized action.'], 403);
            }
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with('vendor')->where('role', UserRole::VENDOR)->findOrFail($id);

        // Delete vendor record first (if exists)
        if ($vendor->vendor) {
            $vendor->vendor->delete();
        }

        // Delete user record
        $vendor->delete();

        // Clear dashboard cache
        app(DashboardCacheService::class)->clear();

        // Return JSON response for AJAX requests
        if (request()->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Vendor deleted successfully',
                'vendor_id' => $id,
            ]);
        }

        // Return redirect for regular requests
        return back()->with('success', 'Vendor deleted successfully');
    }
}
