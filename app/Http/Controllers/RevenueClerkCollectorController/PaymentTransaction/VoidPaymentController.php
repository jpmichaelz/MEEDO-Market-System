<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Actions\VoidRentalPayment;
use App\Http\Controllers\Controller;
use App\Http\Requests\RevenueClerkCollectorRequest\VoidRentalPaymentRequest;
use App\Models\RentalPayment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

class VoidPaymentController extends Controller
{
    /**
     * Void a recorded payment.
     */
    public function __invoke(
        VoidRentalPaymentRequest $request,
        $paymentId,
        VoidRentalPayment $action
    ): RedirectResponse {
        $payment = RentalPayment::findOrFail($paymentId);

        try {
            $action->execute(
                $payment,
                Auth::user(),
                $request->validated('void_reason')
            );

            return back()->with('success', 'Payment has been successfully voided and reversed.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
