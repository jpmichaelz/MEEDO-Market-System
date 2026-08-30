<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Http\Request;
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

        // Support either user_id or vendor_id lookup
        $vendor = Vendor::where('vendor_id', $id)
            ->orWhere('user_id', $id)
            ->firstOrFail();

        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:vendors,email,'.$vendor->vendor_id.',vendor_id',
            'contact_number' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'birthdate' => 'nullable|date',
            'sex' => 'nullable|in:male,female',
            'residence' => 'nullable|string|max:255',
            'civil_status' => 'nullable|string|max:100',
            'occupation' => 'nullable|string|max:255',
        ]);

        // Directly update the vendor record in vendors table
        $vendor->update([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'contact_number' => $request->contact_number,
            'address' => $request->address,
            'birthdate' => $request->birthdate ?? $vendor->birthdate,
            'sex' => $request->sex ?? $vendor->sex,
            'residence' => $request->residence ?? $vendor->residence,
            'civil_status' => $request->civil_status ?? $vendor->civil_status,
            'occupation' => $request->occupation ?? $vendor->occupation,
        ]);

        return back()->with('success', 'Vendor details updated successfully');
    }
}
