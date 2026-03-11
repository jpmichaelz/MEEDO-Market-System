<?php

namespace App\Http\Controllers\Vendor\VendorPaymentController;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\RentalPayment;
use App\Models\StallRental;

class PaymentHistoryController extends Controller
{
    /**
     * Display the payment history for the authenticated vendor.
     */
    public function index(Request $request)
    {
        $vendor = Auth::user()->vendor;
        
        if (!$vendor) {
            return redirect()->route('vendor.dashboard')
                ->with('error', 'Vendor profile not found.');
        }

        // Get all stall rentals for this vendor
        $stallRentals = StallRental::where('vendor_id', $vendor->vendor_id)
            ->with(['stall.section', 'rentalPayments'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Get all payments for this vendor's rentals
        $payments = RentalPayment::whereHas('stallRental', function ($query) use ($vendor) {
            $query->where('vendor_id', $vendor->vendor_id);
        })
        ->with(['stallRental.stall.section'])
        ->orderBy('payment_date', 'desc')
        ->paginate(10);

        return Inertia::render('Vendor/PaymentHistory', [
            'stallRentals' => $stallRentals,
            'payments' => $payments,
            'stats' => [
                'total_rentals' => $stallRentals->count(),
                'active_rentals' => $stallRentals->where('status', 'active')->count(),
                'total_payments' => $payments->total(),
                'total_amount_paid' => $payments->sum('amount_paid'),
            ]
        ]);
    }
}
