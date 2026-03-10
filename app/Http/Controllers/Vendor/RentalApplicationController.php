<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\NewVendorAlert;
use Carbon\Carbon;
use App\Http\Requests\StoreRentalApplicationRequest;

class RentalApplicationController extends Controller
{
    /**
     * Display the rental application form with vendor data and available stalls.
     */
    public function index()
    {
        $vendor = $this->getAuthenticatedVendor();
        $vendorData = $this->formatVendorData($vendor);
        $stalls = $this->getAvailableStalls();

        return Inertia::render('Vendor/RentalApplicationForm/RentalApplicationForm', [
            'vendorData' => $vendorData,
            'stalls' => $stalls,
        ]);
    }

    /**
     * Handle submission of the rental application.
     */
    public function store(StoreRentalApplicationRequest $request)
    {
        $user = Auth::user();
        $vendor = $user?->vendor;

        if ($vendor) {
            $fullName = $request->input('name', '');
            $nameParts = explode(' ', $fullName);
            $firstName = $nameParts[0] ?? $vendor->first_name;
            $lastName = count($nameParts) > 1 ? implode(' ', array_slice($nameParts, 1)) : $vendor->last_name;

            $vendor->update([
                'first_name' => $firstName,
                'last_name' => $lastName,
                'address' => $request->input('address'),
                'age' => $request->input('age'),
                'residence' => $request->input('residence'),
                'civil_status' => $request->input('civilStatus'),
                'occupation' => $request->input('occupation'),
                'annual_gross_income' => $request->input('annualGrossIncome'),
                'contact' => $request->input('contact'),
                'approval_status' => 'pending', 
            ]);
        }

        $vendorName = $request->input('name') ?? ($vendor ? $vendor->first_name . ' ' . $vendor->last_name : 'Unknown');

        // Notify all market supervisors
        $supervisors = User::where('role', 'market_supervisor')->get();
        foreach ($supervisors as $supervisor) {
            $supervisor->notify(new NewVendorAlert($vendorName));
        }

        return redirect()->back()->with('success', 'Application submitted successfully.');
    }

    /**
     * Get the authenticated vendor.
     */
    private function getAuthenticatedVendor(): ?Vendor
    {
        $user = Auth::user();
        return $user?->vendor;
    }

    /**
     * Format vendor data for the frontend.
     */
    private function formatVendorData(?Vendor $vendor): ?array
    {
        if (!$vendor) {
            return null;
        }

        return [
            'name' => $vendor->first_name . ' ' . $vendor->last_name,
            'address' => $vendor->address ?? '',
            'age' => $this->calculateAge($vendor),
            'sex' => $vendor->sex ?? '',
            'residence' => $vendor->residence ?? '',
            'civilStatus' => $vendor->civil_status ?? '',
            'occupation' => $vendor->occupation ?? '',
            'annualGrossIncome' => $vendor->annual_gross_income ?? '',
            'contact' => $vendor->contact ?? '',
        ];
    }

    /**
     * Calculate age from birthdate or use existing age field.
     */
    private function calculateAge(Vendor $vendor): string
    {
        // Prefer birthdate if available
        if ($vendor->birthdate) {
            return Carbon::parse($vendor->birthdate)->age;
        }
        
        // Fallback to existing age field during transition
        return $vendor->age ?? '';
    }

    /**
     * Get available stalls for rental application.
     */
    private function getAvailableStalls(): array
    {
        return Stall::where('status', 'available')
            ->get()
            ->map(function ($stall) {
                return [
                    'id' => $stall->stall_id,
                    'name' => $stall->stall_number,
                    'status' => $stall->status,
                ];
            })
            ->toArray();
    }
}
