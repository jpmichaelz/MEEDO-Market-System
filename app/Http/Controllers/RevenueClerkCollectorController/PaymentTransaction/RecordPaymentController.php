<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Actions\RecordRentalPayment;
use App\Http\Controllers\Controller;
use App\Http\Requests\RevenueClerkCollectorRequest\RecordRentalPaymentRequest;
use App\Models\RentalBill;
use App\Models\Vendor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class RecordPaymentController extends Controller
{
    /**
     * Record a payment for a vendor's rental.
     */
    public function __invoke(RecordRentalPaymentRequest $request, $vendorId, RecordRentalPayment $recordPaymentAction): RedirectResponse
    {
        $vendor = Vendor::findOrFail($vendorId);
        $stallRental = $vendor->stallRentals()->findOrFail($request->rental_id);

        $recordPaymentAction->execute(
            $stallRental,
            $request->amount,
            Auth::user(),
            $request->bill_id ? RentalBill::findOrFail($request->bill_id) : null,
            $request->notes,
            $request->payment_tracking_number,
            $request->payment_method,
            $request->payment_date
        );

        return back()->with('success', 'Payment recorded successfully!');
    }
}
