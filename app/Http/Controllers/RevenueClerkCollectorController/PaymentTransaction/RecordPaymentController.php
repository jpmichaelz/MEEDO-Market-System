<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Actions\RecordRentalPayment;
use App\Http\Controllers\Controller;
use App\Http\Requests\RevenueClerkCollectorRequest\RecordRentalPaymentRequest;
use App\Models\RentalBill;
use App\Models\StallRental;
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
        $vendor = Vendor::where('vendor_id', $vendorId)->orWhere('user_id', $vendorId)->firstOrFail();
        $stallRental = StallRental::where('rental_id', $request->rental_id)->firstOrFail();

        try {
            $payment = $recordPaymentAction->execute(
                $stallRental,
                $request->amount,
                Auth::user(),
                $request->bill_id ? RentalBill::findOrFail($request->bill_id) : null,
                $request->notes,
                $request->payment_tracking_number,
                $request->payment_method,
                $request->payment_date,
                $request->idempotency_key,
                $request->or_number,
                $request->advance_or_number
            );
        } catch (\Exception $e) {
            return back()
                ->withErrors(['error' => $e->getMessage()])
                ->withInput();
        }

        return redirect()->route('rcc.payment-transaction.index')->with([
            'success' => $recordPaymentAction->advancePayment
                ? 'Payment recorded successfully! Two Official Receipts (Accountable Form No. 51) were generated: one for dues and one for advance rent.'
                : 'Payment recorded successfully! Official Receipt (Accountable Form No. 51) has been generated.',
            'recordedPaymentId' => $payment->payment_id,
            'recordedAdvancePaymentId' => $recordPaymentAction->advancePayment?->payment_id,
        ]);
    }
}
