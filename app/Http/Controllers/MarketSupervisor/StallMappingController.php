<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use App\Models\RentalApplication;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StallMappingController extends Controller
{
    public function index()
    {
        // Get all stalls from public_gymnasium establishment with rental info
        $stalls = Stall::where('establishment', 'public_gymnasium')
            ->with(['rentalApplications.vendor'])
            ->get()
            ->map(function ($stall) {
                // Determine stall status based on rental application information
                $status = 'available';
                $vendor = null;
                $vendorUserId = null;
                
                // Check for rental applications for this stall
                $rentalApplication = $stall->rentalApplications->first();
                if ($rentalApplication) {
                    if ($rentalApplication->application_status === 'approved') {
                        $status = 'occupied';
                        $vendor = $rentalApplication->vendor ? $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name : 'Unknown Vendor';
                        $vendorUserId = $rentalApplication->vendor?->user_id;
                    } elseif ($rentalApplication->application_status === 'pending') {
                        $status = 'reserved';
                        $vendor = $rentalApplication->vendor ? $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name : 'Unknown Vendor';
                        $vendorUserId = $rentalApplication->vendor?->user_id;
                    }
                } elseif ($stall->status === 'maintenance') {
                    $status = 'maintenance';
                }

                return [
                    'id' => $stall->stall_id,
                    'stall_number' => $stall->stall_number,
                    'status' => $status,
                    'vendor' => $vendor,
                    'vendor_user_id' => $vendorUserId,
                    'rental_rate' => $stall->rental_rate,
                    'establishment' => $stall->establishment,
                    // Map stall_number to gym_id format for SVG compatibility
                    'gym_id' => 'gym_' . ltrim(str_replace('GYM-', '', $stall->stall_number), '0'),
                ];
            });

        return Inertia::render('Market-Supervisor/Mapping/StallMaps', [
            'stalls' => $stalls,
        ]);
    }

    public function getOccupiedStalls()
    {
        // API endpoint to get occupied stalls
        $occupiedStalls = Stall::where('establishment', 'public_gymnasium')
            ->with(['rentalApplications.vendor'])
            ->get()
            ->filter(function ($stall) {
                // Check for approved rental applications
                $rentalApplication = $stall->rentalApplications->first();
                return $rentalApplication && $rentalApplication->application_status === 'approved';
            })
            ->map(function ($stall) {
                $rentalApplication = $stall->rentalApplications->first();
                return [
                    'id' => $stall->stall_id,
                    'stall_number' => $stall->stall_number,
                    'gym_id' => 'gym_' . ltrim(str_replace('GYM-', '', $stall->stall_number), '0'),
                    'vendor' => $rentalApplication && $rentalApplication->vendor ? $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name : null,
                ];
            })
            ->values(); // Reset array keys

        return response()->json($occupiedStalls);
    }

    /**
     * Get the latest payment for a vendor by user_id.
     */
    public function getVendorPayment(string $userId)
    {
        $vendor = Vendor::where('user_id', $userId)->first();

        if (!$vendor) {
            return response()->json(null);
        }

        // Get the latest rental application for this vendor
        $rentalApp = RentalApplication::where('vendor_id', $vendor->vendor_id)
            ->where('application_status', 'approved')
            ->first();

        if (!$rentalApp) {
            return response()->json(null);
        }

        // Get the stall rental
        $stallRental = \App\Models\StallRental::where('vendor_id', $vendor->vendor_id)->first();

        if (!$stallRental) {
            return response()->json(null);
        }

        // Get the latest payment
        $payment = \App\Models\RentalPayment::where('rental_id', $stallRental->rental_id)
            ->orderByDesc('created_at')
            ->first();

        if (!$payment) {
            // Return a synthetic "pending" payment if no payment records exist yet
            return response()->json([
                'id' => 0,
                'reference_number' => 'N/A',
                'vendor_id' => $vendor->vendor_id,
                'vendor' => [
                    'first_name' => $vendor->first_name,
                    'last_name' => $vendor->last_name,
                    'email' => $vendor->email,
                    'contact_number' => $vendor->contact_number,
                ],
                'description' => 'Stall rental payment',
                'amount' => $stallRental->monthly_rent ?? 0,
                'payment_method' => null,
                'payment_type' => 'rental',
                'status' => 'pending',
                'paid_at' => null,
                'created_at' => $stallRental->created_at,
            ]);
        }

        return response()->json([
            'id' => $payment->payment_id,
            'reference_number' => $payment->reference_number ?? 'N/A',
            'vendor_id' => $vendor->vendor_id,
            'vendor' => [
                'first_name' => $vendor->first_name,
                'last_name' => $vendor->last_name,
                'email' => $vendor->email,
                'contact_number' => $vendor->contact_number,
            ],
            'description' => $payment->notes ?? 'Stall rental payment',
            'amount' => $payment->amount_paid > 0 ? $payment->amount_paid : $payment->amount_due,
            'payment_method' => $payment->payment_method,
            'payment_type' => 'rental',
            'status' => $payment->payment_status,
            'paid_at' => $payment->payment_date,
            'created_at' => $payment->created_at,
        ]);
    }
}
