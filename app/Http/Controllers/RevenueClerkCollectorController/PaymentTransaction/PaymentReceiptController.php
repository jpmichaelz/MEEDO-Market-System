<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Http\Controllers\Controller;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Services\NumberToWordsService;
use App\Services\OfficialReceiptService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PaymentReceiptController extends Controller
{
    /**
     * Get the next suggested sequential Official Receipt number.
     */
    public function getNextOrNumber(): JsonResponse
    {
        return response()->json([
            'next_or_number' => OfficialReceiptService::getNextOrNumber(),
        ]);
    }

    /**
     * Check if an OR number already exists in active records.
     */
    public function checkOrNumber(Request $request): JsonResponse
    {
        $orNumber = trim((string) $request->query('or_number', ''));
        $excludePaymentId = $request->query('exclude_payment_id') ? (int) $request->query('exclude_payment_id') : null;

        $isTaken = OfficialReceiptService::isOrNumberTaken($orNumber, $excludePaymentId);

        return response()->json([
            'is_taken' => $isTaken,
            'or_number' => $orNumber,
            'suggested_or' => $isTaken ? OfficialReceiptService::getNextOrNumber() : null,
        ]);
    }

    /**
     * Prepare data payload for the Official Receipt (Accountable Form No. 51).
     */
    protected function prepareReceiptData(RentalPayment $payment): array
    {
        $payment->loadMissing([
            'rental.vendor.user',
            'rental.stall.establishment',
            'rentalBill',
            'allocations.rentalBill',
            'recordedBy.staff',
        ]);

        $rental = $payment->rental;
        $vendor = $rental?->vendor;
        $stall = $rental?->stall;
        $establishmentName = $stall?->establishment?->name ?? 'Public Market';

        $payorName = $vendor
            ? trim(($vendor->first_name ?? '').' '.($vendor->last_name ?? ''))
            : 'VENDOR';
        if (empty($payorName) && $vendor?->user) {
            $payorName = $vendor->user->name;
        }

        $stallInfo = $stall
            ? 'Stall #'.$stall->stall_number.' ('.$establishmentName.')'
            : null;

        $receiptNumber = $payment->or_number
            ?: ($payment->payment_tracking_number ?: str_pad((string) $payment->payment_id, 7, '0', STR_PAD_LEFT));

        $collections = [];

        if ($payment->allocations->isNotEmpty()) {
            foreach ($payment->allocations as $alloc) {
                $accountCode = match ($alloc->charge_type) {
                    'security_deposit' => '652-01',
                    default => '642-01',
                };

                $label = match ($alloc->charge_type) {
                    'security_deposit' => 'Security Deposit (1-Month)',
                    default => 'Monthly Stall Rental - '.($alloc->billing_period_label ?? 'Rental Bill'),
                };

                $collections[] = [
                    'natureOfCollection' => $label,
                    'accountCode' => $accountCode,
                    'amount' => (float) $alloc->amount_applied,
                ];
            }
        } else {
            $natureOfCollection = match ($payment->payment_type) {
                'security_deposit' => 'Security Deposit',
                default => 'Monthly Stall Rental'.($payment->rentalBill ? ' (Bill #'.$payment->rentalBill->bill_id.')' : ''),
            };

            $accountCode = match ($payment->payment_type) {
                'security_deposit' => '652-01',
                default => '642-01',
            };

            $collections[] = [
                'natureOfCollection' => $natureOfCollection,
                'accountCode' => $accountCode,
                'amount' => (float) $payment->amount,
            ];
        }

        $paymentDate = $payment->payment_date
            ? $payment->payment_date->format('m/d/Y')
            : now()->format('m/d/Y');

        $collectorUser = $payment->recordedBy ?? Auth::user();
        $staffProfile = $collectorUser?->staff;
        if ($staffProfile) {
            $baseName = trim("{$staffProfile->first_name} {$staffProfile->last_name}");
            $position = $staffProfile->position ? ' - '.strtoupper($staffProfile->position) : '';
            $collectorName = $baseName.$position;
        } else {
            $collectorName = $collectorUser?->full_name ?? 'REVENUE CLERK';
        }

        return [
            'payment' => $payment,
            'receiptNumber' => $receiptNumber,
            'paymentDate' => $paymentDate,
            'payorName' => strtoupper($payorName),
            'stallInfo' => $stallInfo,
            'refund' => '',
            'collections' => $collections,
            'totalAmount' => (float) $payment->amount,
            'amountInWords' => NumberToWordsService::convert($payment->amount),
            'paymentMethod' => $payment->payment_method ?? 'cash',
            'bankName' => '',
            'checkNumber' => '',
            'checkDate' => '',
            'collectionOfficer' => strtoupper($collectorName),
            'officeName' => 'OFFICE OF THE TREASURER',
            'locationName' => 'Municipality of Balingasag, Misamis Oriental',
            'leftLogo' => null,
            'rightLogo' => null,
        ];
    }

    /**
     * Authorize user access to the receipt.
     * Vendors may only access their own payment receipts.
     */
    protected function authorizeAccess(RentalPayment $payment): void
    {
        $user = Auth::user();
        if (! $user) {
            abort(401);
        }

        $roleValue = is_object($user->role) ? $user->role->value : (string) $user->role;
        if ($roleValue === 'vendor') {
            $payment->loadMissing('rental');
            $vendor = $user->vendor;
            $paymentVendorId = $payment->rental?->vendor_id;
            if (! $vendor || ! $paymentVendorId || (int) $paymentVendorId !== (int) $vendor->vendor_id) {
                abort(403, 'Unauthorized access to this receipt.');
            }
        }
    }

    /**
     * Preview the HTML Official Receipt (suitable for iframe preview and print).
     */
    public function preview($paymentId)
    {
        $payment = RentalPayment::find($paymentId);

        // Fallback: If $paymentId passed is a StallRental ID, look up its latest completed/active payment
        if (! $payment) {
            $rental = StallRental::find($paymentId);
            $payment = $rental?->latestPayment ?? $rental?->rentalPayments()->latest('payment_date')->first();
        }

        if (! $payment) {
            abort(404, 'No payment receipt found for this record.');
        }

        $this->authorizeAccess($payment);
        $data = $this->prepareReceiptData($payment);

        return view('pdf.official_receipt_template', $data);
    }

    /**
     * Download the Official Receipt as a PDF document.
     */
    public function downloadPdf($paymentId)
    {
        $payment = RentalPayment::find($paymentId);

        // Fallback: If $paymentId passed is a StallRental ID, look up its latest completed/active payment
        if (! $payment) {
            $rental = StallRental::find($paymentId);
            $payment = $rental?->latestPayment ?? $rental?->rentalPayments()->latest('payment_date')->first();
        }

        if (! $payment) {
            abort(404, 'No payment receipt found for this record.');
        }

        $this->authorizeAccess($payment);
        $data = $this->prepareReceiptData($payment);

        $pdf = Pdf::loadView('pdf.official_receipt_template', $data);
        $pdf->setPaper([0, 0, 255.12, 552.76], 'portrait'); // ~90mm x 195mm (matches ~0.495 ratio)

        $filename = 'Official_Receipt_'.str_replace(' ', '_', $data['receiptNumber']).'.pdf';

        return $pdf->download($filename);
    }
}
