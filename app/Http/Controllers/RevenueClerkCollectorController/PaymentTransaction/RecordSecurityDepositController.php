<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Actions\RecordSecurityDeposit;
use App\Http\Controllers\Controller;
use App\Http\Requests\RevenueClerkCollectorRequest\RecordSecurityDepositRequest;
use App\Models\Vendor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class RecordSecurityDepositController extends Controller
{
    /**
     * Record a security deposit payment for a pending rental.
     */
    public function __invoke(RecordSecurityDepositRequest $request, $vendorId, RecordSecurityDeposit $action): RedirectResponse
    {
        $vendor = Vendor::findOrFail($vendorId);
        $stallRental = $vendor->stallRentals()->findOrFail($request->rental_id);

        $payment = $action->execute(
            $stallRental,
            Auth::user(),
            $request->occupancy_start_date,
            $request->payment_date,
            $request->notes,
            $request->payment_method
        );

        return redirect()->route('rcc.payment-transaction.index')->with([
            'success' => 'Security deposit recorded successfully! Official Receipt issued and stall is now occupied.',
            'recordedPaymentId' => $payment->payment_id,
        ]);
    }
}
