<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Enums\UserRole;
use Illuminate\Support\Facades\Auth;

class VendorDetailsController extends Controller
{
    /**
     * Show the form for editing the specified vendor.
     */
    public function edit(string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with(['vendor', 'vendor.letterOfIntent'])
            ->where('role', UserRole::VENDOR)
            ->findOrFail($id);

        return response()->json($vendor);
    }

    /**
     * Update the specified vendor details.
     */
    public function update(Request $request, string $id)
    {
        $auth = Auth::user();

        if ($auth->role !== UserRole::SUPERVISOR) {
            abort(403, 'Unauthorized action.');
        }

        $vendor = User::with('vendor')->where('role', UserRole::VENDOR)->findOrFail($id);
        
        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $id . ',user_id',
            'contact_number' => 'nullable|string|max:20',
            'stall_name' => 'nullable|string|max:255',
            'stall_number' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:500',
        ]);

        // Update user details
        $vendor->update([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'contact_number' => $request->contact_number,
        ]);

        // Update vendor details if vendor record exists
        if ($vendor->vendor) {
            $vendor->vendor->update([
                'stall_name' => $request->stall_name,
                'stall_number' => $request->stall_number,
                'address' => $request->address,
            ]);
        }

        return back()->with('success', 'Vendor details updated successfully');
    }
}
