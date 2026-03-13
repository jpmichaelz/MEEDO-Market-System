<?php

namespace App\Http\Controllers\Vendor\RentalApplication\Services;

use Illuminate\Support\Facades\Auth;
use App\Models\Vendor;
use Carbon\Carbon;

class VendorProfileService
{
    /**
     * Get authenticated vendor.
     */
    public function getAuthenticatedVendor(): ?Vendor
    {
        $user = Auth::user();
        if (!$user) {
            return null;
        }
        
        // Try the relationship first
        $vendor = $user->vendor;
        if ($vendor) {
            return $vendor;
        }
        
        // Fallback to direct lookup in case relationship isn't loaded
        return Vendor::where('user_id', $user->user_id)->first();
    }

    /**
     * Format vendor data for frontend.
     */
    public function formatVendorData(?Vendor $vendor): ?array
    {
        if (!$vendor) {
            return [
                'name' => '',
                'address' => '',
                'birthdate' => '',
                'sex' => '',
                'residence' => '',
                'civilStatus' => '',
                'occupation' => '',
                'annualGrossIncome' => '',
                'contact_number' => '',
                'selectedStall' => '',
            ];
        }

        return [
            'name' => $vendor->first_name . ' ' . $vendor->last_name,
            'address' => $vendor->address ?? '',
            'birthdate' => $vendor->birthdate ?? '',
            'sex' => $vendor->sex ?? '',
            'residence' => $vendor->residence ?? '',
            'civilStatus' => $vendor->civil_status ?? '',
            'occupation' => $vendor->occupation ?? '',
            'annualGrossIncome' => $vendor->annual_gross_income ?? '',
            'contact_number' => $vendor->contact_number ?? '',
            'selectedStall' => '',
            'age' => $this->calculateAge($vendor),
        ];
    }

    /**
     * Calculate age from birthdate.
     */
    private function calculateAge(Vendor $vendor): string
    {
        if ($vendor->birthdate) {
            return Carbon::parse($vendor->birthdate)->age;
        }
        
        return $vendor->age ?? '';
    }

    /**
     * Update vendor information from application data.
     */
    public function updateVendorFromApplication(Vendor $vendor, array $applicationData): void
    {
        $fullName = $applicationData['name'] ?? '';
        $nameParts = explode(' ', $fullName);
        $firstName = $nameParts[0] ?? $vendor->first_name;
        $lastName = count($nameParts) > 1 ? implode(' ', array_slice($nameParts, 1)) : $vendor->last_name;

        $updateData = [
            'first_name' => $firstName,
            'last_name' => $lastName,
            'address' => $applicationData['address'] ?? null,
            'birthdate' => $applicationData['birthdate'] ?? null,
            'sex' => $applicationData['sex'] ?? null,
            'residence' => $applicationData['residence'] ?? null,
            'civil_status' => $applicationData['civilStatus'] ?? null,
            'occupation' => $applicationData['occupation'] ?? null,
            'annual_gross_income' => $applicationData['annualGrossIncome'] ?? null,
            'contact_number' => $applicationData['contact_number'] ?? null,
        ];
        
        $vendor->update($updateData);
    }
}
