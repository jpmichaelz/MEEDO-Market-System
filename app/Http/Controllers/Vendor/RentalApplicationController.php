<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Stall;
use App\Models\Vendor;
use Carbon\Carbon;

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
