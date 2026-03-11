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
                'birthdate' => $request->input('birthdate'),
                'sex' => $request->input('sex'),
                'residence' => $request->input('residence'),
                'civil_status' => $request->input('civilStatus'),
                'occupation' => $request->input('occupation'),
                'annual_gross_income' => $request->input('annualGrossIncome'),
                'contact_number' => $request->input('contact'),
            ]);

            // Create rental application
            $rentalApplication = \App\Models\RentalApplication::create([
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $request->input('selectedStall'),
                'application_date' => Carbon::now(),
                'status' => 'pending',
                'monthly_rent' => $this->getStallRent($request->input('selectedStall')),
            ]);

            // Update stall status
            $stall = Stall::find($request->input('selectedStall'));
            if ($stall) {
                $stall->update(['status' => 'reserved']);
            }

            // Notify market supervisor
            $marketSupervisor = User::where('role', 'market_supervisor')->first();
            if ($marketSupervisor) {
                $marketSupervisor->notify(new NewVendorAlert($vendor, $rentalApplication));
            }

            return redirect()->route('vendor.dashboard')->with('success', 'Rental application submitted successfully!');
        }

        return redirect()->back()->with('error', 'Unable to submit application. Please try again.');
    }

    /**
     * Get authenticated vendor.
     */
    private function getAuthenticatedVendor()
    {
        $user = Auth::user();
        return $user?->vendor;
    }

    /**
     * Format vendor data for the form.
     */
    private function formatVendorData($vendor)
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
                'contact' => '',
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
            'contact' => $vendor->contact_number ?? '',
            'selectedStall' => '',
        ];
    }

    /**
     * Get available stalls.
     */
    private function getAvailableStalls()
    {
        return Stall::where('status', 'available')->get()->map(function ($stall) {
            return [
                'id' => $stall->stall_id,
                'name' => $stall->stall_number,
                'status' => $stall->status,
            ];
        });
    }

    /**
     * Get stall rent price.
     */
    private function getStallRent($stallId)
    {
        $stall = Stall::find($stallId);
        return $stall ? $stall->monthly_rent : 0;
    }
}
